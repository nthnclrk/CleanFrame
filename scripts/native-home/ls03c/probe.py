"""Read-only LS03C compatibility probe for the optional native Home stage.

This contacts the TV, so it refuses to run without --authorised. It changes no
Home/startup value, installs nothing and uses the reviewed SDK-user transport of
scripts/native-home/run.py. The transport stages a temporary script on the TV.
Output stays in the ignored .local/native-home-ls03c/ folder.
"""
import argparse
import base64
import ipaddress
import json
from pathlib import Path
import socket
import subprocess
import sys
import time
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'scripts'))
import local_config  # noqa: E402

EXPECTED_MODEL = 'GQ32LS03CBUXZG'
STAGE = '/home/owner/share/tmp/sdk_tools/'
BEGIN, END = 'CLEANFRAME_HOME_INSPECT_BEGIN', 'CLEANFRAME_HOME_INSPECT_END'


def plan(settings, host):
    sdb = settings['sdk_path'] / 'tools/sdb'
    return ['Model guard: ' + EXPECTED_MODEL + ' (read from http://' + host + ':8001/api/v2/)',
            'SDB: ' + str(sdb) + ' connect ' + host + ':26101',
            'Stage ' + STAGE + 'cfls03c-probe-<token>.sh (read-only script)',
            'Run it once as the SDK user through the reviewed appinstall route',
            'Collect output in .local/native-home-ls03c/probe-output.txt',
            'No Home/startup value is written; no app is installed or launched']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--authorised', action='store_true',
                        help='The owner explicitly authorised this read-only device query.')
    parser.add_argument('--dry-run', action='store_true', help='Print the plan; no network access.')
    parser.add_argument('--connection-only', action='store_true',
                        help='With --authorised: connect and read capability only. Stages nothing.')
    args = parser.parse_args()

    settings = local_config.load_settings(ROOT)
    host = json.loads((ROOT / '.local/device.json').read_text())['host']
    ipaddress.ip_address(host)
    package = settings['identity']['package_id']
    sdb = settings['sdk_path'] / 'tools/sdb'
    out = ROOT / '.local/native-home-ls03c'

    if args.dry_run or not args.authorised:
        print('\n'.join(plan(settings, host)))
        if not args.authorised and not args.dry_run:
            raise SystemExit('Not run: device access needs --authorised from the owner.')
        return
    if not sdb.exists():
        raise SystemExit('SDB not found at the configured SDK path.')

    with urllib.request.urlopen('http://' + host + ':8001/api/v2/', timeout=4) as response:
        info = json.load(response)
    model = info.get('device', {}).get('modelName')
    if model != EXPECTED_MODEL:
        raise SystemExit('Model guard failed (' + str(model) + '); nothing staged.')

    serial = host + ':26101'

    def run(arguments, timeout=12):
        result = subprocess.run([str(sdb)] + arguments, capture_output=True, text=True, timeout=timeout)
        if result.returncode:
            raise RuntimeError('SDB transport failed: ' + result.stdout[-300:] + result.stderr[-300:])
        return result

    # Same connection check as scripts/tv.py: a returncode alone does not confirm a connection.
    try:
        connected = run(['connect', serial])
    except RuntimeError as error:
        raise SystemExit(
            'Cannot open the developer port ' + serial + '; nothing was staged or run.\n' + str(error) + '\n'
            'The TV is not accepting developer connections right now. Wake it fully (not Art Mode or '
            'standby), check Apps > Developer Mode shows this Mac\'s current IP, and if it still '
            'fails switch the TV off at the mains for ten seconds. See scripts/native-home/ls03c/README.md.') from None
    text = (connected.stdout + connected.stderr).lower()
    if 'connected to ' not in text and 'already connected' not in text:
        raise SystemExit('TV connection was not confirmed; nothing staged. Output: ' + text.strip()[-200:])
    print('SDB connection confirmed.')
    capability = run(['-s', serial, 'capability'])
    print(capability.stdout.strip())
    if args.connection_only:
        print('Connection-only check complete. Nothing was staged on the TV.')
        return

    out.mkdir(parents=True, exist_ok=True)
    token = uuid.uuid4().hex[:12]
    local_script = out / ('probe-' + token + '.sh')
    local_script.write_text("PKG='" + package + "'\n" + (Path(__file__).parent / 'probe.sh').read_text())
    remote = STAGE + 'cfls03c-probe-' + token + '.sh'
    try:
        run(['-s', serial, 'push', str(local_script), remote])
    except RuntimeError as error:
        local_script.unlink(missing_ok=True)
        raise SystemExit(
            'Staging was refused; nothing was run on the TV. ' + str(error) + '\n'
            'This is a transport result, not a model result. Check that the TV is awake '
            '(not in Art Mode/standby), that Developer Mode shows the current Mac IP, and '
            'that "npm run tv:info" succeeds. If the file-sync channel stays refused while '
            'capability works, native Home through this route is not available: stop here.') from None

    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as route:
        route.connect((host, 9))
        local = route.getsockname()[0]
    with socket.socket() as listener:
        listener.bind((local, 0))
        listener.listen(1)
        listener.settimeout(18)
        port = listener.getsockname()[1]
        command = 'exec 3<>/dev/tcp/' + local + '/' + str(port) + ';cat ' + remote + '|bash >&3 2>&3;exec 3>&-'
        script = '/bin/mkdir /tmp/s-' + token + ' 2>/dev/null&&{ ' + command + ';}'
        encoded = base64.b64encode(script.encode()).decode()
        name = 'new2.tpk`printf${IFS}%s${IFS}' + encoded + '|base64${IFS}-d|bash`.tpk'
        argument = '0 appinstall tpk ' + name
        if len(argument.encode()) > 400:
            raise SystemExit('Command exceeds reviewed transport length; not executed.')
        proc = subprocess.Popen([str(sdb), '-s', serial, 'shell', argument],
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        try:
            connection, peer = listener.accept()
            if peer[0] != host:
                raise RuntimeError('Unexpected callback peer; no data accepted.')
            chunks = []
            with connection:
                connection.settimeout(8)
                while True:
                    chunk = connection.recv(65536)
                    if not chunk:
                        break
                    chunks.append(chunk)
                    if sum(map(len, chunks)) > 100000:
                        raise RuntimeError('Unexpectedly large diagnostic output.')
            output = b''.join(chunks).decode(errors='replace')
            try:
                stdout, stderr = proc.communicate(timeout=8)
            except subprocess.TimeoutExpired:
                proc.terminate()
                stdout, stderr = proc.communicate(timeout=3)
            (out / 'probe-output.txt').write_text(output)
            (out / 'probe-transport.json').write_text(json.dumps(
                {'returncode': proc.returncode, 'stdout': stdout, 'stderr': stderr,
                 'remote_probe': remote, 'time': time.time()}, indent=2))
            if BEGIN not in output or END not in output:
                raise RuntimeError('Probe incomplete; read-only, but state of the transport is unknown.')
            print(output)
        finally:
            if proc.poll() is None:
                proc.terminate()
                proc.communicate(timeout=3)
            local_script.unlink(missing_ok=True)


if __name__ == '__main__':
    main()
