# ==============================================================================
# ZEEK NETWORK SECURITY MONITOR LOCAL CONFIGURATION (local.zeek)
# Enforces JSON log formatting for HTTP, DNS, SSL, and Connection Telemetry
# ==============================================================================

@load tuning/defaults
@load frameworks/intel/seen
@load frameworks/intel/control
@load protocols/conn/known-hosts
@load protocols/conn/known-services
@load protocols/ssl/extract-certs-pem
@load protocols/dns/detect-external-names

# Force JSON Log Output Format
redef LogAscii::use_json = T;
redef LogAscii::json_timestamps = JSON::TS_ISO8601;

# Enable SMB and DCE-RPC Protocol Logging
@load policy/protocols/smb
@load policy/protocols/conn/weird-stats
