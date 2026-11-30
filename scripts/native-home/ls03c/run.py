"""Run the LS03C native Home helper: query, capture, apply or restore.

Every mode stages files on the TV, so every mode needs --authorised. Apply also
needs --confirm-apply. Nothing here is a background service: each run executes the
helper once as the SDK user. Model, firmware and the saved baseline are re-checked
by the helper on the TV, not only here.

  query    read the live values; writes nothing
  capture  save the live values as the private original baseline (create-new only)
  apply    assign the app to Home/startup; needs the baseline
  restore  put the baseline values back exactly; needs the baseline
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

MODEL = 'GQ32LS03CBUXZG'
FIRMWARE = 'Version=T-KSU2ECDEUC-0090-2230.0;'
STAGE = '/home/owner/share/tmp/sdk_tools/'
ASSEMBLY = 'CleanFrameLS03CControl'
BEGIN, END = 'CLEANFRAME_HOME_INSPECT_BEGIN', 'CLEANFRAME_HOME_INSPECT_END'
KEYS = ['db/appfw/home_appid', 'db/appfw/startup_appid', 'db/appfw/booting_appid_backup', 'db/first_screen/type']
WORK = ROOT / '.local/native-home-ls03c'
BASELINE = WORK / 'original.json'


def validate_baseline(text):
    """The baseline must be a real original state from this firmware; refuse anything else."""
    data = json.loads(text)
    if data.get('HomeCode') != 0 or not isinstance(data.get('Home'), str) or not data['Home'].strip():
        raise ValueError('Home getter did not return a value (HomeCode=' + str(data.get('HomeCode')) +
                         '). Capture refused: an absent Home operation needs a separate reviewed helper.')
    if data.get('Firmware') != FIRMWARE:
        raise ValueError('Baseline firmware does not match the reviewed firmware.')
    if data.get('Uid') != 901:
        raise ValueError('Baseline was not read as the SDK user.')
    strings = data.get('Strings') or {}
    if sorted(strings) != sorted(KEYS) or any(not isinstance(strings[k], str) or not strings[k].strip() for k in KEYS):
        raise ValueError('Baseline is missing a Home/startup string value.')
    if data.get('Autostart') not in (0, 1):
        raise ValueError('Baseline autostart is not 0 or 1.')
    return data


def extract(output):
    for line in output.splitlines():
        for marker in ('CLEANFRAME_HOME_JSON=', 'CLEANFRAME_HOME_APPLIED=', 'CLEANFRAME_HOME_RESTORED='):
            if line.startswith(marker):
                return marker.rstrip('='), line[len(marker):]
    return None, None


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('mode', choices=['query', 'capture', 'apply', 'restore'])
    parser.add_argument('--authorised', action='store_true', help='The owner authorised this device operation.')
    parser.add_argument('--confirm-apply', action='store_true', help='Required for apply: the owner reviewed the commands.')
    parser.add_argument('--replace-baseline', action='store_true',
                        help='capture only: archive a stale baseline (never deleted) and capture a new one. '
                             'Refused if the live state already names this app.')
    args = parser.parse_args()
    mode = args.mode

    settings = local_config.load_settings(ROOT)
    host = json.loads((ROOT / '.local/device.json').read_text())['host']
    ipaddress.ip_address(host)
    sdb = settings['sdk_path'] / 'tools/sdb'
    out = ROOT / '.local/native-home-ls03c/out'
    files = [out / (ASSEMBLY + suffix) for suffix in ('.dll', '.runtimeconfig.json', '.deps.json')]

    print('Mode: ' + mode + ' | target app: ' + settings['identity']['app_id'])
    if not args.authorised:
        raise SystemExit('Not run: every mode stages files on the TV and needs --authorised from the owner.')
    if mode == 'apply' and not args.confirm_apply:
        raise SystemExit('Not run: apply changes Home/startup settings. Add --confirm-apply after review.')
    if args.replace_baseline and mode != 'capture':
        raise SystemExit('--replace-baseline only applies to capture.')
    if mode == 'capture' and BASELINE.exists() and not args.replace_baseline:
        raise SystemExit('A baseline already exists and is never overwritten: ' + str(BASELINE.relative_to(ROOT)) +
                         '\nIf apply reported a changed setting, the baseline is stale: run query, review it, then '
                         'capture --replace-baseline (the old file is archived, not deleted).')
    if mode in ('apply', 'restore'):
        if not BASELINE.exists():
            raise SystemExit('No baseline. Run capture first and back it up privately.')
        try:
            validate_baseline(BASELINE.read_text())
        except ValueError as error:
            raise SystemExit(str(error)) from None
    for path in files + [sdb]:
        if not path.exists():
            raise SystemExit('Missing ' + str(path.relative_to(ROOT) if path.is_relative_to(ROOT) else path) +
                             ' (run prepare.py and the Docker build first).')

    with urllib.request.urlopen('http://' + host + ':8001/api/v2/', timeout=4) as response:
        model = json.load(response).get('device', {}).get('modelName')
    if model != MODEL:
        raise SystemExit('Model guard failed (' + str(model) + '); nothing staged.')

    serial = host + ':26101'

    def run(arguments, timeout=15):
        result = subprocess.run([str(sdb)] + arguments, capture_output=True, text=True, timeout=timeout)
        if result.returncode:
            raise RuntimeError('SDB transport failed: ' + result.stdout[-300:] + result.stderr[-300:])
        return result

    try:
        connected = run(['connect', serial])
    except RuntimeError as error:
        raise SystemExit('Developer port closed; nothing staged. If it stays closed run "sdb kill-server" and '
                         'retry, then see scripts/native-home/ls03c/README.md.\n' + str(error)) from None
    text = (connected.stdout + connected.stderr).lower()
    if 'connected to ' not in text and 'already connected' not in text:
        raise SystemExit('TV connection was not confirmed; nothing staged.')

    # Re-stage on every run so restore survives SDK temporary-file cleanup.
    for source in files:
        run(['-s', serial, 'push', str(source), STAGE + source.name])
    argument_line = '/usr/bin/dotnet ' + STAGE + ASSEMBLY + '.dll ' + mode
    if mode in ('apply', 'restore'):
        run(['-s', serial, 'push', str(BASELINE), STAGE + 'CleanFrameLS03COriginal.json'])
        argument_line += ' ' + STAGE + 'CleanFrameLS03COriginal.json'
    elif mode == 'capture':
        argument_line = '/usr/bin/dotnet ' + STAGE + ASSEMBLY + '.dll query'

    token = uuid.uuid4().hex[:12]
    remote = STAGE + 'cfls03c-' + token + '.sh'
    local_script = WORK / ('run-' + token + '.sh')
    local_script.write_text('set -eu\nprintf \'' + BEGIN + '\\n\'\n' + argument_line + '\nprintf \'' + END + '\\n\'\n')
    try:
        run(['-s', serial, 'push', str(local_script), remote])
    finally:
        local_script.unlink(missing_ok=True)

    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as route:
        route.connect((host, 9))
        local = route.getsockname()[0]
    with socket.socket() as listener:
        listener.bind((local, 0))
        listener.listen(1)
        listener.settimeout(25)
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
                connection.settimeout(10)
                while True:
                    chunk = connection.recv(65536)
                    if not chunk:
                        break
                    chunks.append(chunk)
                    if sum(map(len, chunks)) > 100000:
                        raise RuntimeError('Unexpectedly large output.')
            output = b''.join(chunks).decode(errors='replace')
            try:
                stdout, stderr = proc.communicate(timeout=8)
            except subprocess.TimeoutExpired:
                proc.terminate()
                stdout, stderr = proc.communicate(timeout=3)
        finally:
            if proc.poll() is None:
                proc.terminate()
                proc.communicate(timeout=3)

    WORK.mkdir(parents=True, exist_ok=True)
    (WORK / (mode + '-output.txt')).write_text(output)
    (WORK / (mode + '-transport.json')).write_text(json.dumps(
        {'returncode': proc.returncode, 'stderr': stderr, 'remote': remote, 'time': time.time()}, indent=2))
    refusals = ('Setting changed since snapshot', 'Configuration changed since snapshot', 'Home changed since snapshot',
                'Snapshot was captured on other firmware', 'Unexpected model or firmware', 'Installed launcher is not eligible')
    if END not in output and any(text in output for text in refusals):
        raise SystemExit('The helper refused BEFORE writing anything (a pre-write check failed), so the TV is '
                         'unchanged. Run query to confirm. If a setting changed since the baseline, review it, then '
                         'capture --replace-baseline.\n' + output[-600:])
    if BEGIN not in output or END not in output:
        raise SystemExit('Output incomplete: device state is unknown. Run query before any retry.\n' + output[-600:])
    print(output)
    marker, payload = extract(output)
    if mode in ('apply', 'restore') and marker is None:
        raise SystemExit('No result marker from the helper. Run query and inspect the state before retrying.')

    if mode == 'capture':
        if marker != 'CLEANFRAME_HOME_JSON':
            raise SystemExit('No query result to capture.')
        try:
            data = validate_baseline(payload)
        except ValueError as error:
            raise SystemExit('Not saved: ' + str(error)) from None
        app_id = settings['identity']['app_id']
        if data['Home'] == app_id or data['Strings']['db/appfw/home_appid'] == app_id or data['Autostart'] == 1:
            raise SystemExit('Not saved: the live state already looks applied (app assigned to Home or autostart on). '
                             'A baseline must be the original state; run restore from the existing baseline first.')
        if BASELINE.exists():
            archive = WORK / ('original-' + time.strftime('%Y%m%d-%H%M%S') + '.superseded.json')
            BASELINE.rename(archive)
            print('Previous baseline archived, not deleted: ' + str(archive.relative_to(ROOT)))
        with open(BASELINE, 'x') as handle:
            handle.write(payload + '\n')
        BASELINE.chmod(0o600)
        print('Baseline saved: ' + str(BASELINE.relative_to(ROOT)) + '\n'
              'Copy it to a private backup outside this repository now. Never overwrite it.')


if __name__ == '__main__':
    main()
