set -u
# Read-only compatibility probe. run.py prepends: PKG='<package id>'
# Writes nothing except the transport's own temporary staging files.
printf 'CLEANFRAME_HOME_INSPECT_BEGIN\n'
printf 'IDENTITY\n'
id
uname -m
printf '\nPRODUCT\n'
sed -n '/^Version=/p;/^Model=/p' /etc/prd_info.ini
cat /etc/tizen-release
printf '\nDOTNET\n'
ls -d /usr/share/dotnet/shared/Microsoft.NETCore.App/* 2>/dev/null || echo 'no shared .NET runtime directory'
ls -l /usr/bin/dotnet /usr/bin/dotnet-launcher 2>/dev/null || true
printf '\nNATIVE_LIBRARIES\n'
for lib in libbundle.so.0 libaul.so.0 libvconf.so.0 libcapi-appfw-app-operation-tv.so.0 libapp-context-manager-common.so; do
  found=$(ls /usr/lib/$lib /usr/lib64/$lib /lib/$lib 2>/dev/null | head -n 1)
  if [ -n "$found" ]; then ls -l "$found"; else echo "MISSING $lib"; fi
done
printf '\nHOME_PREFERENCES (read-only vconf reads)\n'
for k in db/appfw/home_appid db/appfw/startup_appid db/appfw/booting_appid_backup db/first_screen/type db/menu/smart_hub/ontvsetting/auto_start; do
  printf '%s => ' "$k"
  vconftool get "$k" 2>&1 | head -n 2
done
printf '\nINSTALLED_LAUNCHER\n'
ls -d "/opt/usr/apps/$PKG" 2>&1 | head -n 1
printf '\nKEY_RULE_REGISTRY_PRESENT (existence only)\n'
ls -l /opt/dbspace/.app_info.db /opt/dbspace/.aul_default_app.db 2>&1 | head -n 4
printf 'CLEANFRAME_HOME_INSPECT_END\n'
