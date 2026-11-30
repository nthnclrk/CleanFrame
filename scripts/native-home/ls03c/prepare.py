"""Generate the LS03C helper source from the owner's private signing identity.

Offline only: reads .local/signing.json, writes .local/native-home-ls03c/src/.
It never contacts the TV, signs anything or builds anything.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'scripts'))
import local_config  # noqa: E402

ASSEMBLY = 'CleanFrameLS03CControl'
PROJECT = ('<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><AssemblyName>' + ASSEMBLY +
           '</AssemblyName><TargetFramework>net6.0</TargetFramework><OutputType>Exe</OutputType>'
           '<UseAppHost>false</UseAppHost><EnableDefaultCompileItems>false</EnableDefaultCompileItems>'
           '</PropertyGroup><ItemGroup><Compile Include="Control.cs" /></ItemGroup></Project>\n')


def generate(root=ROOT):
    identity = local_config.load_settings(root)['identity']
    text = (Path(__file__).parent / 'Control.cs.in').read_text()
    text = text.replace('@@APP_ID@@', identity['app_id']).replace('@@PACKAGE_ID@@', identity['package_id'])
    if '@@' in text:
        raise ValueError('Unresolved template field.')
    local = root / '.local'
    if local.is_symlink():
        raise ValueError('.local must not be a symlink.')
    source = local / 'native-home-ls03c/src'
    source.mkdir(parents=True, exist_ok=True)
    (source / 'Control.cs').write_text(text)
    (source / (ASSEMBLY + '.csproj')).write_text(PROJECT)
    return source


if __name__ == '__main__':
    try:
        destination = generate()
    except (OSError, ValueError) as error:
        raise SystemExit(str(error)) from None
    print('Generated helper source under ' + str(destination.relative_to(ROOT)) + '. No TV connection made.')
    print('Build: dotnet build ' + str((destination / (ASSEMBLY + '.csproj')).relative_to(ROOT)) +
          ' -c Release -o .local/native-home-ls03c/out')
