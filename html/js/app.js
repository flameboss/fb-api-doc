
    const schema = {
  "asyncapi": "3.0.0",
  "info": {
    "title": "Flame Boss MQTT API",
    "version": "1.0.1",
    "description": "April 29, 2025\n## Overview\n\nAPI for interacting with Flame Boss temperature controllers via MQTT/TCP/IP network and\nBluetooth.\n\nGet the latest version of this document in source code at\n\nhttps://github.com/flameboss/fb-api-doc\n\nand published on the web at\n\nhttps://myflameboss.com/doc/api/index.html\n\n## Message Format\nWe use the following terms:\n\n- The **target** or **device** is the controller or sensor.\n- An **uplink** is a message published by the target for the cloud or your application.\n- A **downlink** is a message published by the cloud or by your application to the target.\n\nEvery message is a JSON object with at least one property with key \"name\".\n\nThe controller sends uplink messages when a setting or reading changes.\n\nAn app can request updates immediately by sending downlink messages with only the name property.\nFor example, to request an immediate update on temperatures, send downlink `{\"name\":\"temps\"}` to the target.\n\nNot all uplinks and downlinks are supported on all targets. For example, a target without Bluetooth does not send or receive ble_cx messages, and a target without a display does not support the sound message.\n\n## MQTT\n\nBroker host: myflameboss.com\nProtocol: MQTT v3.1.1\nPort: 8883 for secure TLS connections, 1883 for non-TLS connections\n\n### MQTT Credentials\nSign-up and login at myflameboss.com and visit your dev page to obtain your MQTT credentials:\n\nhttps://myflameboss.com/users/dev\n\n### MQTT Topics\nMost uplinks are published on topic `flameboss/<device_id>/send/data`.\n\nPublic cook data is published on topic `flameboss/<device_id>/send/open`.\n\n(Subscribe to both send topics if the device is added to your account; otherwise just subscribe to the open send topic.)\n\nAll downlinks from your app to the controller are published on topic `flameboss/<device_id>/recv`.\n\nMobile apps can subscribe to `user/<user_id>/recv` to receive asynchronous messages from the server, such as device online/offline notifications. Apps publish uplinks to this topic to request updates from the server.\n\n## LAN MQTT\n\nIf your controller is on the same local network as your app, you can send and receive the same JSON messages using the controller's\ninternal MQTT broker on port 1883. Here are the vitals:\n\nProtocol: MQTT (non-TLS) v3.1.1\nPort: 1883\nUsername: fb\nPassword: The Device PIN (shown on the controller's settings screen)\nTopics: Publish downlinks to flameboss/<device_id>/recv and listen for uplinks on flameboss/<device_id>/send/data\n\n### Switching from HTTP to MQTT (Flame Boss 200, 300 and 500)\n\nThe headed WiFi-only controllers (Flame Boss 200, 300 and 500) can run only one local server at a time.\nWhen they connect to WiFi they start a small HTTP server on port 80 and do not listen on port 1883.\nTo reach the MQTT broker, first send this HTTP request to the controller:\n\n`GET http://<controller_ip>/switch`\n\nThe controller answers \"Switched to Flame Boss Protocol\". Once that HTTP connection closes, it stops\nthe HTTP server and starts the MQTT broker on port 1883. Wait a couple of seconds before connecting.\n\nThe controller stays in MQTT mode until its WiFi restarts (for example after a power cycle or a\nreconnect), when it comes back up on HTTP. If you cannot connect to port 1883, send `/switch` again and retry.\nIf the request fails, the controller may already have switched: go ahead and try port 1883.\n\n## Bluetooth\n\nTargets send and receive the same JSON messages over Bluetooth as they do over the network and MQTT, with one exception: the messages tagged **Bluetooth** in this document exist only on that transport. `auth` is rejected outright when it arrives over MQTT; `ping`, `pong` and `mqtt_cx` are sent and answered only on a Bluetooth link.\n\nA Bluetooth connection has to authenticate with `auth` before the target will accept most downlinks. Until it does, the target accepts `auth` and `id` (plus one or two more that vary by target) and drops the link on anything else.\n\nThe target sends `ping` about every 5 seconds and drops a connection that has sent it nothing for 15 seconds, so answer each one with `pong`.\n\nAdd a newline after every JSON object when both sending to and receiving from the target.\n\nHere are the UUIDs required.\n\n### BBQ Guru\n\nService:\n\nEA2B0001-C5CE-41A0-A76F-715FB5F63288\n\nCharacteristics:\n\nEA2B0002-C5CE-41A0-A76F-715FB5F63288 Rx (app sends to this characteristic)\n\nEA2B0003-C5CE-41A0-A76F-715FB5F63288 Tx (app reads messages from this characteristic)\n\n### Flame Boss, Egg Genius, Cookshack and other targets\n\nService:\n\n838F0001-5250-4C31-BEBF-4020B71E8574\n\nCharacteristics:\n\n6E400002-B5A3-F393-E0A9-E50E24DCCA9E Rx (app sends to this characteristic)\n\n6E400003-B5A3-F393-E0A9-E50E24DCCA9E Tx  (app reads messages from this characteristic)",
    "license": {
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    }
  },
  "defaultContentType": "application/json",
  "servers": {
    "production": {
      "host": "myflameboss.com",
      "protocol": "mqtts",
      "description": "The production Flame Boss MQTT broker on the default secure port 8883. (Some devices use non-TLS connections on port 1883.)"
    }
  },
  "channels": {
    "flameboss/{deviceId}/send/open": {
      "description": "Public messages sent from the target to subscribers to support shared cooks",
      "parameters": {
        "deviceId": {
          "description": "The integer unique identifier of the Flame Boss device"
        }
      },
      "servers": [
        "$ref:$.servers.production"
      ],
      "messages": {
        "time_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Device current time",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "time"
                ],
                "x-parser-schema-id": "<anonymous-schema-3>"
              },
              "epoch": {
                "type": "integer",
                "description": "Time in Unix epoch scale",
                "x-parser-schema-id": "<anonymous-schema-4>"
              },
              "ms": {
                "type": "integer",
                "description": "Fraction of second in ms",
                "x-parser-schema-id": "<anonymous-schema-5>"
              }
            },
            "required": [
              "name",
              "epoch"
            ],
            "example": {
              "name": "time",
              "epoch": 1648224000,
              "ms": 500
            },
            "x-parser-schema-id": "<anonymous-schema-2>"
          },
          "x-parser-unique-object-id": "time_up",
          "x-parser-message-name": "time_up"
        },
        "temps_up": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Temperature readings, set temperature, and blower duty cycle information",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "temps"
                ],
                "x-parser-schema-id": "<anonymous-schema-7>"
              },
              "cook_id": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-8>"
              },
              "sec": {
                "type": "integer",
                "description": "Epoch seconds of data point, might be earlier than ts if it was logged on device",
                "x-parser-schema-id": "<anonymous-schema-9>"
              },
              "temps": {
                "type": "array",
                "items": {
                  "type": "integer",
                  "x-parser-schema-id": "<anonymous-schema-11>"
                },
                "description": "Array of integers, temperatures at sec in configured temp scale",
                "x-parser-schema-id": "<anonymous-schema-10>"
              },
              "set_temp": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-12>"
              },
              "blower": {
                "type": "integer",
                "description": "Blower duty cycle in 0.01% scale (e.g. 2500 = 25%, 10000 = 100%)",
                "x-parser-schema-id": "<anonymous-schema-13>"
              }
            },
            "required": [
              "name",
              "cook_id",
              "sec",
              "temps",
              "set_temp",
              "blower"
            ],
            "example": {
              "name": "temps",
              "cook_id": 12345,
              "sec": 1648224000,
              "temps": [
                225,
                180,
                170,
                0
              ],
              "set_temp": 225,
              "blower": 2500
            },
            "x-parser-schema-id": "<anonymous-schema-6>"
          },
          "x-parser-unique-object-id": "temps_up",
          "x-parser-message-name": "temps_up"
        }
      },
      "x-parser-unique-object-id": "flameboss/{deviceId}/send/open"
    },
    "flameboss/{deviceId}/send/data": {
      "description": "Messages sent from the target to subscribers (uplinks)",
      "parameters": {
        "deviceId": {
          "description": "The integer unique identifier of the Flame Boss device"
        }
      },
      "servers": [
        "$ref:$.servers.production"
      ],
      "messages": {
        "time_up": "$ref:$.channels.flameboss/{deviceId}/send/open.messages.time_up",
        "dns_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "DNS configuration information",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "dns"
                ],
                "x-parser-schema-id": "<anonymous-schema-16>"
              },
              "dhcp": {
                "type": "boolean",
                "description": "True when the addresses came from DHCP, false when they were\nconfigured by the user. Omitted by firmware that predates the\nfield (fb450), so treat a missing value as unknown rather than\nas false.",
                "x-parser-schema-id": "<anonymous-schema-17>"
              },
              "ips": {
                "type": "array",
                "items": {
                  "type": "string",
                  "x-parser-schema-id": "<anonymous-schema-19>"
                },
                "description": "Array of strings of IP addresses, up to 2.\nAn address that is not set is reported as \"0.0.0.0\".",
                "x-parser-schema-id": "<anonymous-schema-18>"
              }
            },
            "required": [
              "name",
              "ips"
            ],
            "example": {
              "name": "dns",
              "dhcp": true,
              "ips": [
                "192.168.1.100",
                "8.8.8.8"
              ]
            },
            "x-parser-schema-id": "<anonymous-schema-15>"
          },
          "x-parser-unique-object-id": "dns_up",
          "x-parser-message-name": "dns_up"
        },
        "ip_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "IP configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "ip"
                ],
                "x-parser-schema-id": "<anonymous-schema-21>"
              },
              "mode": {
                "type": "string",
                "enum": [
                  "manual",
                  "dhcp"
                ],
                "x-parser-schema-id": "<anonymous-schema-22>"
              },
              "ip": {
                "type": "string",
                "description": "IP address",
                "x-parser-schema-id": "<anonymous-schema-23>"
              },
              "netmask": {
                "type": "string",
                "description": "Netmask",
                "x-parser-schema-id": "<anonymous-schema-24>"
              },
              "gateway": {
                "type": "string",
                "description": "Gateway IP address",
                "x-parser-schema-id": "<anonymous-schema-25>"
              }
            },
            "required": [
              "name",
              "mode",
              "ip",
              "netmask",
              "gateway"
            ],
            "example": {
              "name": "ip",
              "mode": "dhcp",
              "ip": "192.168.1.100",
              "netmask": "255.255.255.0",
              "gateway": "192.168.1.1"
            },
            "x-parser-schema-id": "<anonymous-schema-20>"
          },
          "x-parser-unique-object-id": "ip_up",
          "x-parser-message-name": "ip_up"
        },
        "id_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Device identification information",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "id"
                ],
                "x-parser-schema-id": "<anonymous-schema-27>"
              },
              "hw_id": {
                "type": "integer",
                "description": "Device type ID",
                "x-parser-schema-id": "<anonymous-schema-28>"
              },
              "device_id": {
                "type": "integer",
                "description": "Flame Boss device ID",
                "x-parser-schema-id": "<anonymous-schema-29>"
              },
              "uid": {
                "type": "string",
                "description": "Base64 encoded UID",
                "x-parser-schema-id": "<anonymous-schema-30>"
              },
              "pin": {
                "type": "integer",
                "description": "Optional, only sent when device is in AP mode",
                "x-parser-schema-id": "<anonymous-schema-31>"
              }
            },
            "required": [
              "name",
              "hw_id",
              "device_id",
              "uid"
            ],
            "example": {
              "name": "id",
              "hw_id": 123,
              "device_id": 456,
              "uid": "ABC123DEF456=="
            },
            "x-parser-schema-id": "<anonymous-schema-26>"
          },
          "x-parser-unique-object-id": "id_up",
          "x-parser-message-name": "id_up"
        },
        "temps_up": "$ref:$.channels.flameboss/{deviceId}/send/open.messages.temps_up",
        "set_temp_up": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Set temperature",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "set_temp"
                ],
                "x-parser-schema-id": "<anonymous-schema-33>"
              },
              "value": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-34>"
              }
            },
            "required": [
              "name",
              "value"
            ],
            "example": {
              "name": "set_temp",
              "value": 250
            },
            "x-parser-schema-id": "<anonymous-schema-32>"
          },
          "x-parser-unique-object-id": "set_temp_up",
          "x-parser-message-name": "set_temp_up"
        },
        "wifi_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "WiFi configuration information",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "wifi"
                ],
                "x-parser-schema-id": "<anonymous-schema-36>"
              },
              "index": {
                "type": "integer",
                "enum": [
                  0,
                  1
                ],
                "description": "Omitting index is equivalent to index = 0",
                "x-parser-schema-id": "<anonymous-schema-37>"
              },
              "ssid": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-38>"
              },
              "key": {
                "type": "string",
                "description": "May be omitted on some channels for security policy",
                "x-parser-schema-id": "<anonymous-schema-39>"
              }
            },
            "required": [
              "name",
              "ssid",
              "key"
            ],
            "example": {
              "name": "wifi",
              "index": 0,
              "ssid": "MyWifiNetwork",
              "key": "my-wifi-pw"
            },
            "x-parser-schema-id": "<anonymous-schema-35>"
          },
          "x-parser-unique-object-id": "wifi_up",
          "x-parser-message-name": "wifi_up"
        },
        "wifi_cx_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "WiFi connection information",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "wifi_cx"
                ],
                "x-parser-schema-id": "<anonymous-schema-41>"
              },
              "index": {
                "type": "integer",
                "description": "Index of the configured access point the target is using, matching\nthe index in the wifi message. Omitted by targets that do not\nreport it (fb450) and when no access point is configured.",
                "x-parser-schema-id": "<anonymous-schema-42>"
              },
              "connected": {
                "type": "boolean",
                "description": "WiFi is connected to an access point. Omitted on single-radio targets where receiving this message implies connected.",
                "x-parser-schema-id": "<anonymous-schema-43>"
              },
              "rssi": {
                "type": "integer",
                "description": "RSSI signal strength",
                "x-parser-schema-id": "<anonymous-schema-44>"
              },
              "code": {
                "type": "integer",
                "description": "Last error code from attempting to join the configured access point. Useful for diagnosing whether the SSID or password is wrong.",
                "x-parser-schema-id": "<anonymous-schema-45>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "wifi_cx",
              "index": 0,
              "connected": true,
              "rssi": -55,
              "code": 0
            },
            "x-parser-schema-id": "<anonymous-schema-40>"
          },
          "x-parser-unique-object-id": "wifi_cx_up",
          "x-parser-message-name": "wifi_cx_up"
        },
        "wifi_module_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "WiFi module information",
          "description": "Reports the WiFi station MAC address. Sent as part of a sync and in reply to a\nwifi_module downlink. Not all targets send this message. Some targets include\nadditional radio diagnostic properties.\n",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "wifi_module"
                ],
                "x-parser-schema-id": "<anonymous-schema-47>"
              },
              "sta_mac": {
                "type": "string",
                "description": "WiFi station MAC address as lowercase, colon-separated hex",
                "x-parser-schema-id": "<anonymous-schema-48>"
              }
            },
            "required": [
              "name",
              "sta_mac"
            ],
            "example": {
              "name": "wifi_module",
              "sta_mac": "58:8c:81:3b:05:80"
            },
            "x-parser-schema-id": "<anonymous-schema-46>"
          },
          "x-parser-unique-object-id": "wifi_module_up",
          "x-parser-message-name": "wifi_module_up"
        },
        "local_access_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Local (LAN) network access mode",
          "description": "Reports the target's current local access mode, which controls whether the target\naccepts inbound connections to its internal MQTT broker and web server over the LAN.\nSee the LAN MQTT section for connection details.\n",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "local_access"
                ],
                "x-parser-schema-id": "<anonymous-schema-50>"
              },
              "value": {
                "type": "string",
                "enum": [
                  "none",
                  "authenticated",
                  "open"
                ],
                "description": "Local access mode:\n- `none`: No inbound LAN connections are allowed.\n- `authenticated`: Inbound LAN connections are allowed with MQTT authentication (username `fb`, password is the device PIN).\n- `open`: Retired. Unauthenticated inbound LAN connections are no longer supported.\n",
                "x-parser-schema-id": "<anonymous-schema-51>"
              }
            },
            "required": [
              "name",
              "value"
            ],
            "example": {
              "name": "local_access",
              "value": "authenticated"
            },
            "x-parser-schema-id": "<anonymous-schema-49>"
          },
          "x-parser-unique-object-id": "local_access_up",
          "x-parser-message-name": "local_access_up"
        },
        "meat_alarm_up": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Meat alarm configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "meat_alarm"
                ],
                "x-parser-schema-id": "<anonymous-schema-53>"
              },
              "sensor": {
                "type": "integer",
                "minimum": 1,
                "maximum": 3,
                "x-parser-schema-id": "<anonymous-schema-54>"
              },
              "action": {
                "type": "string",
                "enum": [
                  "off",
                  "on",
                  "keep_warm"
                ],
                "x-parser-schema-id": "<anonymous-schema-55>"
              },
              "done_temp": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-56>"
              },
              "warm_temp": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-57>"
              }
            },
            "required": [
              "name",
              "sensor",
              "action",
              "done_temp",
              "warm_temp"
            ],
            "example": {
              "name": "meat_alarm",
              "sensor": 1,
              "action": "on",
              "done_temp": 203,
              "warm_temp": 170
            },
            "x-parser-schema-id": "<anonymous-schema-52>"
          },
          "x-parser-unique-object-id": "meat_alarm_up",
          "x-parser-message-name": "meat_alarm_up"
        },
        "set_temp_limits_up": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Temperature limit settings",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "set_temp_limits"
                ],
                "x-parser-schema-id": "<anonymous-schema-59>"
              },
              "min": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-60>"
              },
              "max": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-61>"
              }
            },
            "required": [
              "name",
              "min",
              "max"
            ],
            "example": {
              "name": "set_temp_limits",
              "min": 150,
              "max": 500
            },
            "x-parser-schema-id": "<anonymous-schema-58>"
          },
          "x-parser-unique-object-id": "set_temp_limits_up",
          "x-parser-message-name": "set_temp_limits_up"
        },
        "pit_alarm_up": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Pit alarm configuration and status",
          "description": "enabled and range are the configuration; status is what the alarm is\ndoing. A target publishes this whenever the status changes, which is\nhow a client learns the alarm went active or started alerting --\nthere are no separate messages for those.\n\nAn alarm that is switched off reports status \"inactive\", not a\nstatus of its own: whether it is switched on is the enabled\nproperty. \"inactive\" therefore covers both off and on-but-waiting,\nwhich is the same thing from a client's side -- nothing is being\nwatched for yet.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "pit_alarm"
                ],
                "x-parser-schema-id": "<anonymous-schema-63>"
              },
              "enabled": {
                "type": "boolean",
                "x-parser-schema-id": "<anonymous-schema-64>"
              },
              "range": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-65>"
              },
              "status": {
                "type": "string",
                "enum": [
                  "inactive",
                  "active",
                  "alerting"
                ],
                "description": "Read-only. \"inactive\" while the alarm is off, and while it is\non but the pit has not yet come within range of the set temp.\n\"active\" once it has and the alarm is watching. \"alerting\"\nwhen the pit has gone too far from the set temp and the target\nis alarming, until it is acknowledged.",
                "x-parser-schema-id": "<anonymous-schema-66>"
              }
            },
            "required": [
              "name",
              "enabled",
              "range",
              "status"
            ],
            "example": {
              "name": "pit_alarm",
              "enabled": true,
              "range": 25,
              "status": "inactive"
            },
            "x-parser-schema-id": "<anonymous-schema-62>"
          },
          "x-parser-unique-object-id": "pit_alarm_up",
          "x-parser-message-name": "pit_alarm_up"
        },
        "labels_up": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Probe labels",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "labels"
                ],
                "x-parser-schema-id": "<anonymous-schema-68>"
              },
              "values": {
                "type": "array",
                "items": {
                  "type": "string",
                  "x-parser-schema-id": "<anonymous-schema-70>"
                },
                "maxItems": 4,
                "description": "Array of 4 strings, max 12 char each",
                "x-parser-schema-id": "<anonymous-schema-69>"
              }
            },
            "required": [
              "name",
              "values"
            ],
            "example": {
              "name": "labels",
              "values": [
                "Pit",
                "Brisket",
                "Butt",
                "Turkey"
              ]
            },
            "x-parser-schema-id": "<anonymous-schema-67>"
          },
          "x-parser-unique-object-id": "labels_up",
          "x-parser-message-name": "labels_up"
        },
        "sound_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Sound configuration and status",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "sound"
                ],
                "x-parser-schema-id": "<anonymous-schema-72>"
              },
              "config": {
                "type": "string",
                "enum": [
                  "off",
                  "chirps",
                  "alarms"
                ],
                "x-parser-schema-id": "<anonymous-schema-73>"
              },
              "status": {
                "type": "string",
                "enum": [
                  "alarm",
                  "off"
                ],
                "x-parser-schema-id": "<anonymous-schema-74>"
              }
            },
            "required": [
              "name",
              "config",
              "status"
            ],
            "example": {
              "name": "sound",
              "config": "chirps",
              "status": "off"
            },
            "x-parser-schema-id": "<anonymous-schema-71>"
          },
          "x-parser-unique-object-id": "sound_up",
          "x-parser-message-name": "sound_up"
        },
        "pid_up": {
          "tags": [
            {
              "name": "Fan Control"
            }
          ],
          "summary": "PID controller configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "pid"
                ],
                "x-parser-schema-id": "<anonymous-schema-76>"
              },
              "p": {
                "type": "integer",
                "description": "p * 100",
                "x-parser-schema-id": "<anonymous-schema-77>"
              },
              "i": {
                "type": "integer",
                "description": "i * 1000",
                "x-parser-schema-id": "<anonymous-schema-78>"
              },
              "d": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-79>"
              },
              "ff": {
                "type": "integer",
                "description": "Learned duty cycle when no error from adaptive feed forward method",
                "x-parser-schema-id": "<anonymous-schema-80>"
              },
              "min_dc": {
                "type": "integer",
                "description": "Minimum duty cycle",
                "x-parser-schema-id": "<anonymous-schema-81>"
              },
              "pvl": {
                "type": "integer",
                "description": "Process value limit, caps output at this number * pit temp",
                "x-parser-schema-id": "<anonymous-schema-82>"
              }
            },
            "required": [
              "name",
              "p",
              "i",
              "d",
              "ff",
              "min_dc",
              "pvl"
            ],
            "example": {
              "name": "pid",
              "p": 1000,
              "i": 500,
              "d": 250,
              "ff": 3000,
              "min_dc": 1500,
              "pvl": 2
            },
            "x-parser-schema-id": "<anonymous-schema-75>"
          },
          "x-parser-unique-object-id": "pid_up",
          "x-parser-message-name": "pid_up"
        },
        "gpid_up": {
          "tags": [
            {
              "name": "Fan Control"
            }
          ],
          "summary": "BBQ Guru PID controller configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "gpid"
                ],
                "x-parser-schema-id": "<anonymous-schema-84>"
              },
              "ramp": {
                "type": "integer",
                "minimum": 0,
                "maximum": 4,
                "description": "Ramp, 0 = disabled, 1-3 = ramp pit temp to maintain the food target temp on that probe",
                "x-parser-schema-id": "<anonymous-schema-85>"
              },
              "sc": {
                "type": "integer",
                "minimum": 0,
                "maximum": 4,
                "description": "Smart cook setting",
                "x-parser-schema-id": "<anonymous-schema-86>"
              },
              "cyc": {
                "type": "integer",
                "minimum": 1,
                "maximum": 10,
                "description": "Cycle time in seconds when smart cook setting is 4",
                "x-parser-schema-id": "<anonymous-schema-87>"
              },
              "prop": {
                "type": "integer",
                "minimum": 10,
                "maximum": 50,
                "description": "Proportional band in degrees F when smart cook is 4",
                "x-parser-schema-id": "<anonymous-schema-88>"
              }
            },
            "required": [
              "name",
              "ramp",
              "sc",
              "cyc",
              "prop"
            ],
            "example": {
              "name": "gpid",
              "ramp": 0,
              "sc": 2,
              "cyc": 5,
              "prop": 25
            },
            "x-parser-schema-id": "<anonymous-schema-83>"
          },
          "x-parser-unique-object-id": "gpid_up",
          "x-parser-message-name": "gpid_up"
        },
        "open_pit_up": {
          "tags": [
            {
              "name": "Fan Control"
            }
          ],
          "summary": "Open pit configuration and status",
          "description": "Published when the controller detects the pit opened or closed, when the settings change, and on every connect. The server notifies users when open changes from the state it last stored, so repeats are harmless. Older Flame Boss firmware sends only max_pause, and reports the lid with the deprecated opened and closed uplinks instead of open.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "open_pit"
                ],
                "x-parser-schema-id": "<anonymous-schema-90>"
              },
              "enabled": {
                "type": "boolean",
                "description": "Default is true if omitted",
                "x-parser-schema-id": "<anonymous-schema-91>"
              },
              "drop": {
                "type": "integer",
                "description": "Pit fall from its recent peak that signals open, in tenths of a degree C",
                "x-parser-schema-id": "<anonymous-schema-92>"
              },
              "window": {
                "type": "integer",
                "description": "Seconds within which the pit must fall by drop",
                "x-parser-schema-id": "<anonymous-schema-93>"
              },
              "max_pause": {
                "type": "integer",
                "description": "Max open pause time in seconds",
                "x-parser-schema-id": "<anonymous-schema-94>"
              },
              "open": {
                "type": "boolean",
                "description": "Whether the pit is open, with the fan paused",
                "x-parser-schema-id": "<anonymous-schema-95>"
              }
            },
            "required": [
              "name",
              "max_pause"
            ],
            "example": {
              "name": "open_pit",
              "enabled": true,
              "drop": 30,
              "window": 10,
              "max_pause": 120,
              "open": false
            },
            "x-parser-schema-id": "<anonymous-schema-89>"
          },
          "x-parser-unique-object-id": "open_pit_up",
          "x-parser-message-name": "open_pit_up"
        },
        "step_up": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Step configuration and status",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "step"
                ],
                "x-parser-schema-id": "<anonymous-schema-97>"
              },
              "index": {
                "type": "integer",
                "description": "0-based step",
                "x-parser-schema-id": "<anonymous-schema-98>"
              },
              "active": {
                "type": "boolean",
                "description": "Currently on this step",
                "x-parser-schema-id": "<anonymous-schema-99>"
              },
              "step_name": {
                "type": "string",
                "description": "Name of step",
                "x-parser-schema-id": "<anonymous-schema-100>"
              },
              "set_temp": {
                "type": "integer",
                "description": "Set temp to hold during this step",
                "x-parser-schema-id": "<anonymous-schema-101>"
              },
              "end_by": {
                "type": "string",
                "enum": [
                  "time",
                  "temp",
                  "none"
                ],
                "x-parser-schema-id": "<anonymous-schema-102>"
              },
              "time": {
                "type": "integer",
                "description": "Time this step lasts in seconds if end_by == time",
                "x-parser-schema-id": "<anonymous-schema-103>"
              },
              "temp": {
                "type": "integer",
                "description": "Target temp that causes to next step if end_by == temp",
                "x-parser-schema-id": "<anonymous-schema-104>"
              },
              "sensor": {
                "type": "integer",
                "description": "Sensor used for target temp if end_by = temp (default 1 aka meat 1)",
                "x-parser-schema-id": "<anonymous-schema-105>"
              },
              "started_at": {
                "type": "integer",
                "description": "Epoch this step started",
                "x-parser-schema-id": "<anonymous-schema-106>"
              }
            },
            "required": [
              "name",
              "index",
              "active",
              "step_name",
              "set_temp",
              "end_by"
            ],
            "example": {
              "name": "step",
              "index": 0,
              "active": true,
              "step_name": "Smoke",
              "set_temp": 225,
              "end_by": "time",
              "time": 7200,
              "started_at": 1648224000
            },
            "x-parser-schema-id": "<anonymous-schema-96>"
          },
          "x-parser-unique-object-id": "step_up",
          "x-parser-message-name": "step_up"
        },
        "device_temp_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Device temperature",
          "description": "This message is sent when it changes 5 degrees C or 1 degree if device temp is high. (Not supported on 400.)",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "device_temp"
                ],
                "x-parser-schema-id": "<anonymous-schema-108>"
              },
              "value": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-109>"
              }
            },
            "required": [
              "name",
              "value"
            ],
            "example": {
              "name": "device_temp",
              "value": 85
            },
            "x-parser-schema-id": "<anonymous-schema-107>"
          },
          "x-parser-unique-object-id": "device_temp_up",
          "x-parser-message-name": "device_temp_up"
        },
        "dc_input_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "DC input voltage",
          "description": "This uplink is published when dc_input changes 0.1 volts.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "dc_input"
                ],
                "x-parser-schema-id": "<anonymous-schema-111>"
              },
              "value": {
                "type": "integer",
                "description": "Input voltage in decivolts",
                "x-parser-schema-id": "<anonymous-schema-112>"
              }
            },
            "required": [
              "name",
              "value"
            ],
            "example": {
              "name": "dc_input",
              "value": 120
            },
            "x-parser-schema-id": "<anonymous-schema-110>"
          },
          "x-parser-unique-object-id": "dc_input_up",
          "x-parser-message-name": "dc_input_up"
        },
        "meat_alarm_triggered_up": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Meat alarm triggered",
          "description": "This uplink is published when the meat is done.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "meat_alarm_triggered"
                ],
                "x-parser-schema-id": "<anonymous-schema-114>"
              },
              "sensor": {
                "type": "integer",
                "minimum": 1,
                "maximum": 3,
                "x-parser-schema-id": "<anonymous-schema-115>"
              }
            },
            "required": [
              "name",
              "sensor"
            ],
            "example": {
              "name": "meat_alarm_triggered",
              "sensor": 1
            },
            "x-parser-schema-id": "<anonymous-schema-113>"
          },
          "x-parser-unique-object-id": "meat_alarm_triggered_up",
          "x-parser-message-name": "meat_alarm_triggered_up"
        },
        "vent_advice_up": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Vent advice",
          "description": "This uplink is published when pit temp has been above set temp for a long time.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "vent_advice"
                ],
                "x-parser-schema-id": "<anonymous-schema-117>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "vent_advice"
            },
            "x-parser-schema-id": "<anonymous-schema-116>"
          },
          "x-parser-unique-object-id": "vent_advice_up",
          "x-parser-message-name": "vent_advice_up"
        },
        "opened_up": {
          "tags": [
            {
              "name": "Deprecated"
            }
          ],
          "summary": "Cooker opened - DEPRECATED - use openPitUplink instead",
          "description": "This uplink is published when the controller detects the cooker is opened.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "opened"
                ],
                "x-parser-schema-id": "<anonymous-schema-119>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "opened"
            },
            "x-parser-schema-id": "<anonymous-schema-118>"
          },
          "x-parser-unique-object-id": "opened_up",
          "x-parser-message-name": "opened_up"
        },
        "closed_up": {
          "tags": [
            {
              "name": "Deprecated"
            }
          ],
          "summary": "Cooker closed - DEPRECATED - use openPitUplink instead",
          "description": "This uplink is published when the controller detects the cooker is closed.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "closed"
                ],
                "x-parser-schema-id": "<anonymous-schema-121>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "closed"
            },
            "x-parser-schema-id": "<anonymous-schema-120>"
          },
          "x-parser-unique-object-id": "closed_up",
          "x-parser-message-name": "closed_up"
        },
        "probe_overtemp_up": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Probe overtemperature",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "probe_overtemp"
                ],
                "x-parser-schema-id": "<anonymous-schema-123>"
              },
              "sensor": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-124>"
              }
            },
            "required": [
              "name",
              "sensor"
            ],
            "example": {
              "name": "probe_overtemp",
              "sensor": 1
            },
            "x-parser-schema-id": "<anonymous-schema-122>"
          },
          "x-parser-unique-object-id": "probe_overtemp_up",
          "x-parser-message-name": "probe_overtemp_up"
        },
        "device_overtemp_up": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Device overtemperature",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "device_overtemp"
                ],
                "x-parser-schema-id": "<anonymous-schema-126>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "device_overtemp"
            },
            "x-parser-schema-id": "<anonymous-schema-125>"
          },
          "x-parser-unique-object-id": "device_overtemp_up",
          "x-parser-message-name": "device_overtemp_up"
        },
        "wifi_scan_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "WiFi scan results",
          "description": "This uplink is published at startup, and in response to wifi_scan\ndownlink, to show results of discovered access points, one message\nfor each AP discovered.\n\nThe list is not plain strongest-first. The target puts the networks\nit is configured to join at the front, in the order it holds them and\nwhatever their signal, and sorts everything after them by descending\nrssi. A client that wants signal order throughout must sort for\nitself. Usually the two coincide, because a target tends to sit near\nthe network it is configured for, so a client that assumes signal\norder will mostly be right and occasionally wrong.\n\nSeveral entries may share an ssid, one per BSSID. The bssid is what\ntells them apart.\n\nOnly networks the scan actually found are reported. A target also\nholds the networks it is configured to join, and one of those that is\nout of range is not a scan result and is left out; a client reads its\nconfigured networks from the wifi messages instead. A target that\nfound nothing therefore sends no wifi_scan messages at all, so a\nclient waiting for the last index should also time out.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "wifi_scan"
                ],
                "x-parser-schema-id": "<anonymous-schema-128>"
              },
              "index": {
                "type": "integer",
                "description": "the index from 0 to count - 1 of this message response to the wifi_scan downlink",
                "x-parser-schema-id": "<anonymous-schema-129>"
              },
              "count": {
                "type": "integer",
                "description": "how many wifi_scan messages are being sent in one response to the wifi_scan downlink",
                "x-parser-schema-id": "<anonymous-schema-130>"
              },
              "ssid": {
                "type": "string",
                "description": "the ssid of the access point",
                "x-parser-schema-id": "<anonymous-schema-131>"
              },
              "rssi": {
                "type": "integer",
                "description": "Signal strength in dBm, as the target reports it: a small\nnegative number, roughly -20 near the access point to -95 at\nthe edge of range. This said \"rssi x 10\" with an example of\n-550, which no target has ever sent -- all of them publish the\nvalue straight from an int8_t, which could not hold -550.",
                "x-parser-schema-id": "<anonymous-schema-132>"
              },
              "bssid": {
                "type": "string",
                "description": "optional, bssid of AP",
                "x-parser-schema-id": "<anonymous-schema-133>"
              }
            },
            "required": [
              "name",
              "index",
              "count",
              "ssid",
              "rssi"
            ],
            "example": {
              "name": "wifi_scan",
              "index": 0,
              "count": 5,
              "ssid": "fb",
              "rssi": -55
            },
            "x-parser-schema-id": "<anonymous-schema-127>"
          },
          "x-parser-unique-object-id": "wifi_scan_up",
          "x-parser-message-name": "wifi_scan_up"
        },
        "mqtt_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "MQTT broker configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "mqtt"
                ],
                "x-parser-schema-id": "<anonymous-schema-135>"
              },
              "host": {
                "type": "string",
                "description": "MQTT broker hostname",
                "x-parser-schema-id": "<anonymous-schema-136>"
              },
              "ips": {
                "type": "array",
                "items": {
                  "type": "string",
                  "x-parser-schema-id": "<anonymous-schema-138>"
                },
                "description": "Resolved IP addresses of the broker. Sent in place of a single\nip: no target sends an ip property.",
                "x-parser-schema-id": "<anonymous-schema-137>"
              },
              "port": {
                "type": "integer",
                "description": "MQTT broker port, reported as the port actually in use rather\nthan the configured one. Not sent by every target (fb550 omits\nit).",
                "x-parser-schema-id": "<anonymous-schema-139>"
              },
              "tls": {
                "type": "boolean",
                "description": "TLS enabled",
                "x-parser-schema-id": "<anonymous-schema-140>"
              },
              "username": {
                "type": "string",
                "description": "MQTT username. Not sent by every target.",
                "x-parser-schema-id": "<anonymous-schema-141>"
              },
              "local_en": {
                "type": "boolean",
                "description": "Local MQTT broker enabled. Not sent by every target.",
                "x-parser-schema-id": "<anonymous-schema-142>"
              },
              "keepalive": {
                "type": "integer",
                "description": "MQTT keepalive interval in seconds",
                "x-parser-schema-id": "<anonymous-schema-143>"
              }
            },
            "required": [
              "name",
              "host"
            ],
            "example": {
              "name": "mqtt",
              "host": "myflameboss.com",
              "ips": [
                "1.2.3.4"
              ],
              "port": 8883,
              "tls": true,
              "username": "D-12345",
              "keepalive": 60
            },
            "x-parser-schema-id": "<anonymous-schema-134>"
          },
          "x-parser-unique-object-id": "mqtt_up",
          "x-parser-message-name": "mqtt_up"
        },
        "ble_cx_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "BLE connection status",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "ble_cx"
                ],
                "x-parser-schema-id": "<anonymous-schema-145>"
              },
              "connected": {
                "type": "boolean",
                "x-parser-schema-id": "<anonymous-schema-146>"
              }
            },
            "required": [
              "name",
              "connected"
            ],
            "example": {
              "name": "ble_cx",
              "connected": true
            },
            "x-parser-schema-id": "<anonymous-schema-144>"
          },
          "x-parser-unique-object-id": "ble_cx_up",
          "x-parser-message-name": "ble_cx_up"
        },
        "broker_up": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Cloud server the target last heard from",
          "description": "Diagnostic. The target sends this when it connects to the cloud and whenever it\nreceives a broker downlink. `id` is the number of the cloud server that last sent\nthe target a broker downlink since boot: id 2 means s2.myflameboss.com.\n0 means no broker downlink has reached the target since boot, so the target has\nnot completed a round trip with the cloud. Query it over Bluetooth to learn which\nserver a target last reached when the cloud cannot reach it.\nSupported on UltraQ.\n",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "broker"
                ],
                "x-parser-schema-id": "<anonymous-schema-148>"
              },
              "id": {
                "type": "integer",
                "description": "Cloud server number, or 0 if none since boot",
                "x-parser-schema-id": "<anonymous-schema-149>"
              }
            },
            "required": [
              "name",
              "id"
            ],
            "example": {
              "name": "broker",
              "id": 2
            },
            "x-parser-schema-id": "<anonymous-schema-147>"
          },
          "x-parser-unique-object-id": "broker_up",
          "x-parser-message-name": "broker_up"
        },
        "synced_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Sent after all sync uplinks have been published",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "synced"
                ],
                "x-parser-schema-id": "<anonymous-schema-151>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "synced"
            },
            "x-parser-schema-id": "<anonymous-schema-150>"
          },
          "x-parser-unique-object-id": "synced_up",
          "x-parser-message-name": "synced_up"
        },
        "dl_progress_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Published periodically during a firmware update to report download progress",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "dl_progress"
                ],
                "x-parser-schema-id": "<anonymous-schema-153>"
              },
              "target": {
                "type": "string",
                "enum": [
                  "app"
                ],
                "x-parser-schema-id": "<anonymous-schema-154>"
              },
              "version": {
                "type": "string",
                "description": "Version string of the firmware being downloaded (e.g. \"1.2.3\")",
                "x-parser-schema-id": "<anonymous-schema-155>"
              },
              "percent": {
                "type": "integer",
                "description": "Download progress as a percentage from 0 to 100",
                "x-parser-schema-id": "<anonymous-schema-156>"
              }
            },
            "required": [
              "name",
              "target",
              "version",
              "percent"
            ],
            "example": {
              "name": "dl_progress",
              "target": "app",
              "version": "1.2.3",
              "percent": 42
            },
            "x-parser-schema-id": "<anonymous-schema-152>"
          },
          "x-parser-unique-object-id": "dl_progress_up",
          "x-parser-message-name": "dl_progress_up"
        },
        "timer_up": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Timer configuration and status",
          "description": "The timer value, if action is not none, counts down. When it gets to zero, the action is performed, either changing the internal/effective set temperature to the hold temperature (hold), or sending an alert (alarm).",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "timer"
                ],
                "x-parser-schema-id": "<anonymous-schema-158>"
              },
              "action": {
                "type": "string",
                "enum": [
                  "none",
                  "hold",
                  "alarm"
                ],
                "description": "what to do when the timer expires. If hold, change the internal set temperature to the hold temperature.",
                "x-parser-schema-id": "<anonymous-schema-159>"
              },
              "value": {
                "type": "integer",
                "description": "start value of the timer in seconds",
                "x-parser-schema-id": "<anonymous-schema-160>"
              },
              "hold": {
                "type": "integer",
                "description": "the hold temperature",
                "x-parser-schema-id": "<anonymous-schema-161>"
              },
              "ends_at": {
                "type": "integer",
                "description": "if status is active, this is the timestamp when the timer will expire.",
                "x-parser-schema-id": "<anonymous-schema-162>"
              },
              "status": {
                "type": "string",
                "enum": [
                  "off",
                  "active",
                  "triggered"
                ],
                "description": "If status is triggered and action is hold, the controller has an effective set temperature equal to the hold temperature.\nIf status is triggered and action is alarm, the controller is alerting.\nNote: this property is redundant and can be computed from action and ends_at.\nHowever, it might be different than the computed value temporarily due to time differences\nbetween the target and its communicating peers.",
                "x-parser-schema-id": "<anonymous-schema-163>"
              }
            },
            "required": [
              "name",
              "action",
              "value",
              "status",
              "ends_at"
            ],
            "example": {
              "name": "timer",
              "action": "hold",
              "value": 3600,
              "status": "active",
              "ends_at": 1747429645
            },
            "x-parser-schema-id": "<anonymous-schema-157>"
          },
          "x-parser-unique-object-id": "timer_up",
          "x-parser-message-name": "timer_up"
        },
        "state_up": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Says what state the cooker is in: idle, run, error, production (trying to pass the production test)",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "state"
                ],
                "x-parser-schema-id": "<anonymous-schema-165>"
              },
              "value": {
                "type": "string",
                "enum": [
                  "idle",
                  "run",
                  "error",
                  "production"
                ],
                "x-parser-schema-id": "<anonymous-schema-166>"
              }
            },
            "required": [
              "name",
              "value"
            ],
            "example": {
              "name": "state",
              "type": "run"
            },
            "x-parser-schema-id": "<anonymous-schema-164>"
          },
          "x-parser-unique-object-id": "state_up",
          "x-parser-message-name": "state_up"
        },
        "auth_up": {
          "tags": [
            {
              "name": "Bluetooth"
            }
          ],
          "summary": "Bluetooth authentication state",
          "description": "Bluetooth only. The target rejects an auth downlink that arrives over\nMQTT, and never sends this uplink on an MQTT topic.\n\nSent in reply to an auth downlink. The pin property carries the state\nas well as the value:\n\n- `0`: no PIN is set on the target. The next auth downlink that\n  carries a pin sets it.\n- `1`: a PIN is set and this Bluetooth connection is not\n  authenticated. This is also the reply to a wrong PIN, and to any\n  PIN sent while the target is refusing attempts.\n- any other value: the connection is authenticated, and the value is\n  the target's PIN. An authenticated connection is told this whatever\n  pin it sent, so a client whose stored PIN disagrees should take the\n  target's.\n\nUntil a connection is authenticated the target accepts only a short\nlist of downlinks. auth and id are on that list for every target;\nthe rest of it varies by target. Anything else makes the target drop\nthe Bluetooth link.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "auth"
                ],
                "x-parser-schema-id": "<anonymous-schema-168>"
              },
              "pin": {
                "type": "integer",
                "description": "0 when no PIN is set, 1 when not authenticated, otherwise the\ntarget's PIN.",
                "x-parser-schema-id": "<anonymous-schema-169>"
              }
            },
            "required": [
              "name",
              "pin"
            ],
            "example": {
              "name": "auth",
              "pin": 1
            },
            "x-parser-schema-id": "<anonymous-schema-167>"
          },
          "x-parser-unique-object-id": "auth_up",
          "x-parser-message-name": "auth_up"
        },
        "ping_up": {
          "tags": [
            {
              "name": "Bluetooth"
            }
          ],
          "summary": "Keepalive sent by the target over Bluetooth",
          "description": "The target sends this on its own roughly every 5 seconds while a\nBluetooth connection is open. Reply with pong.\n\nThe target drops a Bluetooth connection that has sent it nothing for\n15 seconds, so an app that never answers a ping is disconnected and\nhas to rediscover and reconnect.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "ping"
                ],
                "x-parser-schema-id": "<anonymous-schema-171>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "ping"
            },
            "x-parser-schema-id": "<anonymous-schema-170>"
          },
          "x-parser-unique-object-id": "ping_up",
          "x-parser-message-name": "ping_up"
        },
        "mqtt_cx_up": {
          "tags": [
            {
              "name": "Bluetooth"
            }
          ],
          "summary": "Whether the target is connected to the MQTT broker",
          "description": "Reports whether the target currently has a connection to the cloud\nMQTT broker.\n\nUseful over Bluetooth, where it is how an app learns that the target\nreached the cloud after being given WiFi credentials. On an MQTT\ntopic it says nothing the subscriber does not already know, and not\nevery target sends it there.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "mqtt_cx"
                ],
                "x-parser-schema-id": "<anonymous-schema-173>"
              },
              "connected": {
                "type": "boolean",
                "description": "True when the target has a live connection to the broker",
                "x-parser-schema-id": "<anonymous-schema-174>"
              }
            },
            "required": [
              "name",
              "connected"
            ],
            "example": {
              "name": "mqtt_cx",
              "connected": true
            },
            "x-parser-schema-id": "<anonymous-schema-172>"
          },
          "x-parser-unique-object-id": "mqtt_cx_up",
          "x-parser-message-name": "mqtt_cx_up"
        }
      },
      "x-parser-unique-object-id": "flameboss/{deviceId}/send/data"
    },
    "flameboss/{deviceId}/recv": {
      "summary": "Messages sent to the target (downlinks)",
      "description": "Publish messages to this topic to control the target or request data from the target.\nTo request updates, send a message with only the name property.\nFor example: `{\"name\": \"temps\"}`\nTo request update of all settings and readings, publish a sync message to\nthis topic.\nFor example: '{\"name\": \"sync\"}'\n",
      "parameters": {
        "deviceId": {
          "description": "The integer unique identifier of the Flame Boss target"
        }
      },
      "servers": [
        "$ref:$.servers.production"
      ],
      "messages": {
        "time_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Set device time or request device time",
          "description": "Omit epoch to ask the target what time it has. Send epoch, and\noptionally ms, to set it.\n\nEither way the target answers with a time uplink, and the answer\ncarries the clock the target ended up with rather than an echo of\nwhat was sent, so a client should take the reply over its own value.\nFirmware written before this answered only the bare request: a set\nwent unacknowledged, so do not block on a reply from an older target.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "time"
                ],
                "x-parser-schema-id": "<anonymous-schema-177>"
              },
              "epoch": {
                "type": "integer",
                "description": "Time in Unix epoch scale",
                "x-parser-schema-id": "<anonymous-schema-178>"
              },
              "ms": {
                "type": "integer",
                "description": "Fraction of second in ms",
                "x-parser-schema-id": "<anonymous-schema-179>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "time",
              "epoch": 1648224000,
              "ms": 500
            },
            "x-parser-schema-id": "<anonymous-schema-176>"
          },
          "x-parser-unique-object-id": "time_down",
          "x-parser-message-name": "time_down"
        },
        "dns_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Set DNS configuration or request DNS configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "dns"
                ],
                "x-parser-schema-id": "<anonymous-schema-181>"
              },
              "dhcp": {
                "type": "boolean",
                "description": "True to take the DNS addresses from DHCP, false to use the\naddresses given in ips.",
                "x-parser-schema-id": "<anonymous-schema-182>"
              },
              "ips": {
                "type": "array",
                "items": {
                  "type": "string",
                  "x-parser-schema-id": "<anonymous-schema-184>"
                },
                "description": "Array of strings of IP addresses, up to 2.\nOmit the whole payload body to request current DNS configuration.",
                "x-parser-schema-id": "<anonymous-schema-183>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "dns",
              "dhcp": false,
              "ips": [
                "192.168.1.100"
              ]
            },
            "x-parser-schema-id": "<anonymous-schema-180>"
          },
          "x-parser-unique-object-id": "dns_down",
          "x-parser-message-name": "dns_down"
        },
        "ip_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Set or request IP configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "ip"
                ],
                "x-parser-schema-id": "<anonymous-schema-186>"
              },
              "mode": {
                "type": "string",
                "enum": [
                  "manual",
                  "dhcp"
                ],
                "description": "Omit mode and every address field to request the current IP\nconfiguration. Send mode dhcp on its own to switch to DHCP.",
                "x-parser-schema-id": "<anonymous-schema-187>"
              },
              "ip": {
                "type": "string",
                "description": "IP address. Required when mode is manual.",
                "x-parser-schema-id": "<anonymous-schema-188>"
              },
              "netmask": {
                "type": "string",
                "description": "Netmask. Required when mode is manual.",
                "x-parser-schema-id": "<anonymous-schema-189>"
              },
              "gateway": {
                "type": "string",
                "description": "Gateway IP address. Required when mode is manual.",
                "x-parser-schema-id": "<anonymous-schema-190>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "ip",
              "mode": "manual",
              "ip": "192.168.1.100",
              "netmask": "255.255.255.0",
              "gateway": "192.168.1.1"
            },
            "x-parser-schema-id": "<anonymous-schema-185>"
          },
          "x-parser-unique-object-id": "ip_down",
          "x-parser-message-name": "ip_down"
        },
        "id_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Request device identification information",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "id"
                ],
                "x-parser-schema-id": "<anonymous-schema-192>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "id"
            },
            "x-parser-schema-id": "<anonymous-schema-191>"
          },
          "x-parser-unique-object-id": "id_down",
          "x-parser-message-name": "id_down"
        },
        "set_temp_down": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Set the set temperature or request current set temperature",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "set_temp"
                ],
                "x-parser-schema-id": "<anonymous-schema-194>"
              },
              "value": {
                "type": "integer",
                "description": "Omit to request current set temperature",
                "x-parser-schema-id": "<anonymous-schema-195>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "set_temp",
              "value": 250
            },
            "x-parser-schema-id": "<anonymous-schema-193>"
          },
          "x-parser-unique-object-id": "set_temp_down",
          "x-parser-message-name": "set_temp_down"
        },
        "wifi_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Set or request WiFi configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "wifi"
                ],
                "x-parser-schema-id": "<anonymous-schema-197>"
              },
              "index": {
                "type": "integer",
                "enum": [
                  0,
                  1
                ],
                "description": "Omitting index is equivalent to index = 0",
                "x-parser-schema-id": "<anonymous-schema-198>"
              },
              "ssid": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-199>"
              },
              "key": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-200>"
              }
            },
            "required": [
              "name",
              "ssid"
            ],
            "example": {
              "name": "wifi",
              "index": 0,
              "ssid": "MyWifiNetwork",
              "key": "wifi-password"
            },
            "x-parser-schema-id": "<anonymous-schema-196>"
          },
          "x-parser-unique-object-id": "wifi_down",
          "x-parser-message-name": "wifi_down"
        },
        "wifi_scan_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Request WiFi scan",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "wifi_scan"
                ],
                "x-parser-schema-id": "<anonymous-schema-202>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "wifi_scan"
            },
            "x-parser-schema-id": "<anonymous-schema-201>"
          },
          "x-parser-unique-object-id": "wifi_scan_down",
          "x-parser-message-name": "wifi_scan_down"
        },
        "wifi_module_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Request WiFi module information",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "wifi_module"
                ],
                "x-parser-schema-id": "<anonymous-schema-204>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "wifi_module"
            },
            "x-parser-schema-id": "<anonymous-schema-203>"
          },
          "x-parser-unique-object-id": "wifi_module_down",
          "x-parser-message-name": "wifi_module_down"
        },
        "local_access_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Set or request local (LAN) network access mode",
          "description": "Sets the target's local access mode. Send a message with only the `name` property to\nrequest the current value without changing it. The target replies with a `local_access`\nuplink. Setting `value` to `open` is rejected because unauthenticated inbound LAN\nconnections are no longer supported.\n",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "local_access"
                ],
                "x-parser-schema-id": "<anonymous-schema-206>"
              },
              "value": {
                "type": "string",
                "enum": [
                  "none",
                  "authenticated"
                ],
                "description": "Local access mode:\n- `none`: Disallow inbound LAN connections.\n- `authenticated`: Allow inbound LAN connections with MQTT authentication (username `fb`, password is the device PIN).\n",
                "x-parser-schema-id": "<anonymous-schema-207>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "local_access",
              "value": "authenticated"
            },
            "x-parser-schema-id": "<anonymous-schema-205>"
          },
          "x-parser-unique-object-id": "local_access_down",
          "x-parser-message-name": "local_access_down"
        },
        "ble_cx_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Get the status of the BLE interface",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "ble_cx"
                ],
                "x-parser-schema-id": "<anonymous-schema-209>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "ble_cx"
            },
            "x-parser-schema-id": "<anonymous-schema-208>"
          },
          "x-parser-unique-object-id": "ble_cx_down",
          "x-parser-message-name": "ble_cx_down"
        },
        "meat_alarm_down": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Set meat alarm configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "meat_alarm"
                ],
                "x-parser-schema-id": "<anonymous-schema-211>"
              },
              "sensor": {
                "type": "integer",
                "minimum": 1,
                "maximum": 3,
                "x-parser-schema-id": "<anonymous-schema-212>"
              },
              "action": {
                "type": "string",
                "enum": [
                  "off",
                  "on",
                  "keep_warm"
                ],
                "x-parser-schema-id": "<anonymous-schema-213>"
              },
              "done_temp": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-214>"
              },
              "warm_temp": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-215>"
              }
            },
            "required": [
              "name",
              "sensor",
              "action",
              "done_temp",
              "warm_temp"
            ],
            "example": {
              "name": "meat_alarm",
              "sensor": 1,
              "action": "on",
              "done_temp": 203,
              "warm_temp": 170
            },
            "x-parser-schema-id": "<anonymous-schema-210>"
          },
          "x-parser-unique-object-id": "meat_alarm_down",
          "x-parser-message-name": "meat_alarm_down"
        },
        "pit_alarm_down": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Set pit alarm configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "pit_alarm"
                ],
                "x-parser-schema-id": "<anonymous-schema-217>"
              },
              "enabled": {
                "type": "boolean",
                "x-parser-schema-id": "<anonymous-schema-218>"
              },
              "range": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-219>"
              }
            },
            "required": [
              "name",
              "enabled",
              "range"
            ],
            "example": {
              "name": "pit_alarm",
              "enabled": true,
              "range": 25
            },
            "x-parser-schema-id": "<anonymous-schema-216>"
          },
          "x-parser-unique-object-id": "pit_alarm_down",
          "x-parser-message-name": "pit_alarm_down"
        },
        "labels_down": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Set probe labels",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "labels"
                ],
                "x-parser-schema-id": "<anonymous-schema-221>"
              },
              "values": {
                "type": "array",
                "items": {
                  "type": "string",
                  "x-parser-schema-id": "<anonymous-schema-223>"
                },
                "maxItems": 4,
                "description": "Array of 4 strings, max 12 char each",
                "x-parser-schema-id": "<anonymous-schema-222>"
              }
            },
            "required": [
              "name",
              "values"
            ],
            "example": {
              "name": "labels",
              "values": [
                "Pit",
                "Brisket",
                "Butt",
                "Turkey"
              ]
            },
            "x-parser-schema-id": "<anonymous-schema-220>"
          },
          "x-parser-unique-object-id": "labels_down",
          "x-parser-message-name": "labels_down"
        },
        "sound_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Set sound configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "sound"
                ],
                "x-parser-schema-id": "<anonymous-schema-225>"
              },
              "config": {
                "type": "string",
                "enum": [
                  "off",
                  "chirps",
                  "alarms"
                ],
                "x-parser-schema-id": "<anonymous-schema-226>"
              }
            },
            "required": [
              "name",
              "config"
            ],
            "example": {
              "name": "sound",
              "config": "chirps"
            },
            "x-parser-schema-id": "<anonymous-schema-224>"
          },
          "x-parser-unique-object-id": "sound_down",
          "x-parser-message-name": "sound_down"
        },
        "pid_down": {
          "tags": [
            {
              "name": "Fan Control"
            }
          ],
          "summary": "Set PID controller configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "pid"
                ],
                "x-parser-schema-id": "<anonymous-schema-228>"
              },
              "p": {
                "type": "integer",
                "description": "p * 100",
                "x-parser-schema-id": "<anonymous-schema-229>"
              },
              "i": {
                "type": "integer",
                "description": "i * 1000",
                "x-parser-schema-id": "<anonymous-schema-230>"
              },
              "d": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-231>"
              },
              "ff": {
                "type": "integer",
                "description": "Learned duty cycle when no error from adaptive feed forward method",
                "x-parser-schema-id": "<anonymous-schema-232>"
              },
              "min_dc": {
                "type": "integer",
                "description": "Minimum duty cycle",
                "x-parser-schema-id": "<anonymous-schema-233>"
              },
              "pvl": {
                "type": "integer",
                "description": "Process value limit, caps output at this number * pit temp",
                "x-parser-schema-id": "<anonymous-schema-234>"
              }
            },
            "required": [
              "name",
              "p",
              "i",
              "d",
              "ff",
              "min_dc",
              "pvl"
            ],
            "example": {
              "name": "pid",
              "p": 1000,
              "i": 500,
              "d": 250,
              "ff": 3000,
              "min_dc": 1500,
              "pvl": 2
            },
            "x-parser-schema-id": "<anonymous-schema-227>"
          },
          "x-parser-unique-object-id": "pid_down",
          "x-parser-message-name": "pid_down"
        },
        "gpid_down": {
          "tags": [
            {
              "name": "Fan Control"
            }
          ],
          "summary": "Set BBQ Guru PID controller configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "gpid"
                ],
                "x-parser-schema-id": "<anonymous-schema-236>"
              },
              "sc": {
                "type": "integer",
                "minimum": 0,
                "maximum": 4,
                "description": "Smart cook setting",
                "x-parser-schema-id": "<anonymous-schema-237>"
              },
              "cyc": {
                "type": "integer",
                "minimum": 1,
                "maximum": 10,
                "description": "Cycle time in seconds when smart cook setting is 4",
                "x-parser-schema-id": "<anonymous-schema-238>"
              },
              "prop": {
                "type": "integer",
                "minimum": 10,
                "maximum": 50,
                "description": "Proportional band in degrees F when smart cook is 4",
                "x-parser-schema-id": "<anonymous-schema-239>"
              }
            },
            "required": [
              "name",
              "sc",
              "cyc",
              "prop"
            ],
            "example": {
              "name": "gpid",
              "sc": 2,
              "cyc": 5,
              "prop": 25
            },
            "x-parser-schema-id": "<anonymous-schema-235>"
          },
          "x-parser-unique-object-id": "gpid_down",
          "x-parser-message-name": "gpid_down"
        },
        "open_pit_down": {
          "tags": [
            {
              "name": "Fan Control"
            }
          ],
          "summary": "Set open pit configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "open_pit"
                ],
                "x-parser-schema-id": "<anonymous-schema-241>"
              },
              "max_pause": {
                "type": "integer",
                "description": "Max open pause time in seconds",
                "x-parser-schema-id": "<anonymous-schema-242>"
              }
            },
            "required": [
              "name",
              "max_pause"
            ],
            "example": {
              "name": "open_pit",
              "max_pause": 300
            },
            "x-parser-schema-id": "<anonymous-schema-240>"
          },
          "x-parser-unique-object-id": "open_pit_down",
          "x-parser-message-name": "open_pit_down"
        },
        "step_down": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Set step configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "step"
                ],
                "x-parser-schema-id": "<anonymous-schema-244>"
              },
              "index": {
                "type": "integer",
                "description": "0-based step",
                "x-parser-schema-id": "<anonymous-schema-245>"
              },
              "step_name": {
                "type": "string",
                "description": "Name of step",
                "x-parser-schema-id": "<anonymous-schema-246>"
              },
              "set_temp": {
                "type": "integer",
                "description": "Set temp to hold during this step",
                "x-parser-schema-id": "<anonymous-schema-247>"
              },
              "end_by": {
                "type": "string",
                "enum": [
                  "time",
                  "temp",
                  "none"
                ],
                "x-parser-schema-id": "<anonymous-schema-248>"
              },
              "time": {
                "type": "integer",
                "description": "Time this step lasts in seconds",
                "x-parser-schema-id": "<anonymous-schema-249>"
              },
              "temp": {
                "type": "integer",
                "description": "Target temp that causes to next step if end_by == temp",
                "x-parser-schema-id": "<anonymous-schema-250>"
              },
              "sensor": {
                "type": "integer",
                "description": "Sensor used for target temp if end_by = temp",
                "x-parser-schema-id": "<anonymous-schema-251>"
              }
            },
            "required": [
              "name",
              "index",
              "step_name",
              "set_temp",
              "end_by"
            ],
            "example": {
              "name": "step",
              "index": 0,
              "step_name": "Smoke",
              "set_temp": 225,
              "end_by": "time",
              "time": 7200
            },
            "x-parser-schema-id": "<anonymous-schema-243>"
          },
          "x-parser-unique-object-id": "step_down",
          "x-parser-message-name": "step_down"
        },
        "timer_down": {
          "tags": [
            {
              "name": "Cooking"
            }
          ],
          "summary": "Set timer configuration or request timer configuration and status",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "timer"
                ],
                "x-parser-schema-id": "<anonymous-schema-253>"
              },
              "action": {
                "type": "string",
                "enum": [
                  "none",
                  "hold",
                  "alarm"
                ],
                "description": "what to do when the timer expires. If hold, change the internal set temperature to the hold temperature.",
                "x-parser-schema-id": "<anonymous-schema-254>"
              },
              "value": {
                "type": "integer",
                "description": "start value of the timer in seconds",
                "x-parser-schema-id": "<anonymous-schema-255>"
              },
              "hold": {
                "type": "integer",
                "description": "the hold temperature",
                "x-parser-schema-id": "<anonymous-schema-256>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "timer",
              "action": "hold",
              "value": 14400,
              "hold": 656
            },
            "x-parser-schema-id": "<anonymous-schema-252>"
          },
          "x-parser-unique-object-id": "timer_down",
          "x-parser-message-name": "timer_down"
        },
        "state_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Turns the cooker off (not supported on most targets because they do not have an on/off state)",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "state"
                ],
                "x-parser-schema-id": "<anonymous-schema-258>"
              },
              "value": {
                "type": "string",
                "enum": [
                  "idle"
                ],
                "x-parser-schema-id": "<anonymous-schema-259>"
              }
            },
            "required": [
              "name",
              "value"
            ],
            "example": {
              "name": "state",
              "value": "idle"
            },
            "x-parser-schema-id": "<anonymous-schema-257>"
          },
          "x-parser-unique-object-id": "state_down",
          "x-parser-message-name": "state_down"
        },
        "mqtt_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Set MQTT broker configuration or request current configuration",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "mqtt"
                ],
                "x-parser-schema-id": "<anonymous-schema-261>"
              },
              "host": {
                "type": "string",
                "description": "MQTT broker hostname",
                "x-parser-schema-id": "<anonymous-schema-262>"
              },
              "ip": {
                "type": "string",
                "description": "MQTT broker IP address",
                "x-parser-schema-id": "<anonymous-schema-263>"
              },
              "tls": {
                "type": "boolean",
                "description": "TLS enabled",
                "x-parser-schema-id": "<anonymous-schema-264>"
              },
              "keepalive": {
                "type": "integer",
                "description": "MQTT keepalive interval in seconds, minimum 10, 0 to disable",
                "x-parser-schema-id": "<anonymous-schema-265>"
              },
              "timeout": {
                "type": "integer",
                "description": "MQTT timeout in seconds, minimum 5, must be less than keepalive",
                "x-parser-schema-id": "<anonymous-schema-266>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "mqtt",
              "host": "myflameboss.com",
              "keepalive": 60,
              "timeout": 10
            },
            "x-parser-schema-id": "<anonymous-schema-260>"
          },
          "x-parser-unique-object-id": "mqtt_down",
          "x-parser-message-name": "mqtt_down"
        },
        "broker_down": {
          "tags": [
            {
              "name": "Network"
            }
          ],
          "summary": "Get the cloud server the target last heard from",
          "description": "Send with only the name property to request a broker uplink.\nThe cloud server sends `id` in reply to a broker uplink whose id is not its own\nserver number; the target stores it and echoes it back. Apps should not send `id`.\n",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "broker"
                ],
                "x-parser-schema-id": "<anonymous-schema-268>"
              },
              "id": {
                "type": "integer",
                "description": "Cloud server number (sent by the cloud server only)",
                "x-parser-schema-id": "<anonymous-schema-269>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "broker"
            },
            "x-parser-schema-id": "<anonymous-schema-267>"
          },
          "x-parser-unique-object-id": "broker_down",
          "x-parser-message-name": "broker_down"
        },
        "reset_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Reset different levels of the device: the mqtt connection, the wifi connection, or the processor",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "reset"
                ],
                "x-parser-schema-id": "<anonymous-schema-271>"
              },
              "type": {
                "type": "string",
                "enum": [
                  "mqtt",
                  "wifi",
                  "device"
                ],
                "x-parser-schema-id": "<anonymous-schema-272>"
              }
            },
            "required": [
              "name",
              "type"
            ],
            "example": {
              "name": "reset",
              "type": "device"
            },
            "x-parser-schema-id": "<anonymous-schema-270>"
          },
          "x-parser-unique-object-id": "reset_down",
          "x-parser-message-name": "reset_down"
        },
        "log_level_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Set the log level that is output on topic flameboss/<device_id>/log",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "log_level"
                ],
                "x-parser-schema-id": "<anonymous-schema-274>"
              },
              "value": {
                "type": "string",
                "enum": [
                  "info",
                  "warn"
                ],
                "x-parser-schema-id": "<anonymous-schema-275>"
              }
            },
            "required": [
              "name",
              "value"
            ],
            "example": {
              "name": "log_level",
              "value": "info"
            },
            "x-parser-schema-id": "<anonymous-schema-273>"
          },
          "x-parser-unique-object-id": "log_level_down",
          "x-parser-message-name": "log_level_down"
        },
        "dl_start_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Initiate a firmware update. **Warning: do not use this unless you know what you are doing — sending an incorrect version or a corrupt image will brick the device.**",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "dl_start"
                ],
                "x-parser-schema-id": "<anonymous-schema-277>"
              },
              "target": {
                "type": "string",
                "enum": [
                  "app"
                ],
                "description": "Must be \"app\". Other values are ignored.",
                "x-parser-schema-id": "<anonymous-schema-278>"
              },
              "version": {
                "type": "string",
                "description": "Firmware version string (e.g. \"1.2.3\"). Must be strictly newer than the version currently running on the device, otherwise the downlink is ignored.",
                "x-parser-schema-id": "<anonymous-schema-279>"
              },
              "path": {
                "type": "string",
                "description": "Path component appended to the broker's fw-dl base URL to form the download URL. The device fetches firmware from `http(s)://<broker>/fw-dl/<path>`.",
                "x-parser-schema-id": "<anonymous-schema-280>"
              },
              "length": {
                "type": "integer",
                "description": "Expected byte length of the firmware image. Optional but recommended.",
                "x-parser-schema-id": "<anonymous-schema-281>"
              }
            },
            "required": [
              "name",
              "target",
              "version",
              "path"
            ],
            "example": {
              "name": "dl_start",
              "target": "app",
              "version": "1.2.3",
              "path": "fb500-1.2.3.bin",
              "length": 524288
            },
            "x-parser-schema-id": "<anonymous-schema-276>"
          },
          "x-parser-unique-object-id": "dl_start_down",
          "x-parser-message-name": "dl_start_down"
        },
        "alarm_ack_down": {
          "tags": [
            {
              "name": "Alarms"
            }
          ],
          "summary": "Reset and silence any active alert including for pit alert, meat alert, or timer alert",
          "description": "The target answers with a sound uplink, whose status field says\nwhether it is still making a noise. There is no alarm_ack uplink: the\ndownlink can touch the pit alert, the meat alerts and the timer at\nonce, and no single message describes all of them. Nor does the\ntarget necessarily publish the new state of each alert it reset, so a\nclient that needs those should ask for them.\n\nFirmware written before this answers nothing at all, so do not block\non a reply from an older target.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "alarm_ack"
                ],
                "x-parser-schema-id": "<anonymous-schema-283>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "alarm_ack"
            },
            "x-parser-schema-id": "<anonymous-schema-282>"
          },
          "x-parser-unique-object-id": "alarm_ack_down",
          "x-parser-message-name": "alarm_ack_down"
        },
        "sync_down": {
          "tags": [
            {
              "name": "Device"
            }
          ],
          "summary": "Request all settings and readings from the device",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "sync"
                ],
                "x-parser-schema-id": "<anonymous-schema-285>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "sync"
            },
            "x-parser-schema-id": "<anonymous-schema-284>"
          },
          "x-parser-unique-object-id": "sync_down",
          "x-parser-message-name": "sync_down"
        },
        "auth_down": {
          "tags": [
            {
              "name": "Bluetooth"
            }
          ],
          "summary": "Authenticate a Bluetooth connection, or request the current state",
          "description": "Bluetooth only. A target that receives this over MQTT ignores it.\n\nOmit pin to request the current authentication state.\n\nSend the target's PIN to authenticate. On a connection that is\nalready authenticated this is only a question: the target reports its\nown PIN and ignores the value sent.\n\nThe PIN is stored rather than checked in two cases:\n\n- The target has no PIN set, so the auth uplink reports pin 0. The\n  pin in this message becomes the target's PIN. This is how a client\n  pairs with a target. The pin must be 2 or more, since the uplink\n  spends 0 and 1 on state; a target that refuses one answers with\n  pin 0 and stays unpaired.\n- The connection is authenticated and the pin is 0. That unpairs the\n  target and drops the connection, and is what a client sends when it\n  removes the target. Nothing answers it.\n\nFirmware written before this rule stores any PIN sent on an\nauthenticated connection, silently changing it. Do not rely on either\nbehaviour to change a PIN: unpair and pair again.\n\nWrong PINs count against a limit, after which the target refuses even\nthe right PIN. How many it allows, and how the refusal ends, varies by\ntarget: some clear it after a quiet period, some not before the next\npower cycle. Older firmware stops replying to auth at that point\ninstead of refusing.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "auth"
                ],
                "x-parser-schema-id": "<anonymous-schema-287>"
              },
              "pin": {
                "type": "integer",
                "description": "The target's PIN, shown on its settings screen.\nOmit to request the current authentication state.",
                "x-parser-schema-id": "<anonymous-schema-288>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "auth",
              "pin": 1234
            },
            "x-parser-schema-id": "<anonymous-schema-286>"
          },
          "x-parser-unique-object-id": "auth_down",
          "x-parser-message-name": "auth_down"
        },
        "pong_down": {
          "tags": [
            {
              "name": "Bluetooth"
            }
          ],
          "summary": "Reply to a ping",
          "description": "Send in reply to a ping uplink. The target does nothing with the\ncontents; receiving any message is what resets its idle timer, and\npong is the message that carries no other meaning. Apps send at most\none pong every 2 seconds.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "pong"
                ],
                "x-parser-schema-id": "<anonymous-schema-290>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "pong"
            },
            "x-parser-schema-id": "<anonymous-schema-289>"
          },
          "x-parser-unique-object-id": "pong_down",
          "x-parser-message-name": "pong_down"
        },
        "mqtt_cx_down": {
          "tags": [
            {
              "name": "Bluetooth"
            }
          ],
          "summary": "Request MQTT connection status",
          "description": "A request only; there is nothing to set. The target replies with an\nmqtt_cx uplink.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "mqtt_cx"
                ],
                "x-parser-schema-id": "<anonymous-schema-292>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "mqtt_cx"
            },
            "x-parser-schema-id": "<anonymous-schema-291>"
          },
          "x-parser-unique-object-id": "mqtt_cx_down",
          "x-parser-message-name": "mqtt_cx_down"
        }
      },
      "x-parser-unique-object-id": "flameboss/{deviceId}/recv"
    },
    "user/{userId}/recv": {
      "summary": "Messages between the server and mobile apps",
      "description": "Mobile apps subscribe to this topic to receive asynchronous messages from the server.\nApps publish uplinks to this topic to request updates.\n",
      "parameters": {
        "userId": {
          "description": "The integer unique identifier of the user"
        }
      },
      "servers": [
        "$ref:$.servers.production"
      ],
      "messages": {
        "connected_down": {
          "tags": [
            {
              "name": "User"
            }
          ],
          "summary": "Device connected notification from the server",
          "description": "Sent by the server to mobile apps when a device connects to the MQTT broker.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "connected"
                ],
                "x-parser-schema-id": "<anonymous-schema-295>"
              },
              "device_id": {
                "type": "integer",
                "description": "The device that connected",
                "x-parser-schema-id": "<anonymous-schema-296>"
              },
              "server": {
                "type": "string",
                "description": "The MQTT broker host the device connected to. If different from the app's current broker, the app should reconnect to this server for that device.",
                "x-parser-schema-id": "<anonymous-schema-297>"
              }
            },
            "required": [
              "name",
              "server"
            ],
            "example": {
              "name": "connected",
              "device_id": 12345,
              "server": "myflameboss.com"
            },
            "x-parser-schema-id": "<anonymous-schema-294>"
          },
          "x-parser-unique-object-id": "connected_down",
          "x-parser-message-name": "connected_down"
        },
        "connected_up": {
          "tags": [
            {
              "name": "User"
            }
          ],
          "summary": "Request device connected status from the server",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "connected"
                ],
                "x-parser-schema-id": "<anonymous-schema-299>"
              }
            },
            "required": [
              "name"
            ],
            "example": {
              "name": "connected"
            },
            "x-parser-schema-id": "<anonymous-schema-298>"
          },
          "x-parser-unique-object-id": "connected_up",
          "x-parser-message-name": "connected_up"
        },
        "cook_note_down": {
          "tags": [
            {
              "name": "User"
            }
          ],
          "summary": "Cook note change notification",
          "description": "Sent by the server to mobile apps when a cook note is created, updated, or deleted. The app should fetch the note content via the REST API.",
          "payload": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "enum": [
                  "cook_note"
                ],
                "x-parser-schema-id": "<anonymous-schema-301>"
              },
              "action": {
                "type": "string",
                "enum": [
                  "created",
                  "updated",
                  "deleted"
                ],
                "x-parser-schema-id": "<anonymous-schema-302>"
              },
              "id": {
                "type": "integer",
                "description": "The cook note ID",
                "x-parser-schema-id": "<anonymous-schema-303>"
              },
              "cook_id": {
                "type": "integer",
                "description": "The cook this note belongs to",
                "x-parser-schema-id": "<anonymous-schema-304>"
              }
            },
            "required": [
              "name",
              "action",
              "id",
              "cook_id"
            ],
            "example": {
              "name": "cook_note",
              "action": "created",
              "id": 42,
              "cook_id": 12345
            },
            "x-parser-schema-id": "<anonymous-schema-300>"
          },
          "x-parser-unique-object-id": "cook_note_down",
          "x-parser-message-name": "cook_note_down"
        }
      },
      "x-parser-unique-object-id": "user/{userId}/recv"
    }
  },
  "operations": {
    "auth uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.auth_up"
      ],
      "tags": [
        {
          "name": "Bluetooth"
        }
      ],
      "x-parser-unique-object-id": "auth uplink"
    },
    "auth downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.auth_down"
      ],
      "tags": [
        {
          "name": "Bluetooth"
        }
      ],
      "x-parser-unique-object-id": "auth downlink"
    },
    "ping uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.ping_up"
      ],
      "tags": [
        {
          "name": "Bluetooth"
        }
      ],
      "x-parser-unique-object-id": "ping uplink"
    },
    "pong downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.pong_down"
      ],
      "tags": [
        {
          "name": "Bluetooth"
        }
      ],
      "x-parser-unique-object-id": "pong downlink"
    },
    "mqtt_cx uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.mqtt_cx_up"
      ],
      "tags": [
        {
          "name": "Bluetooth"
        }
      ],
      "x-parser-unique-object-id": "mqtt_cx uplink"
    },
    "mqtt_cx downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.mqtt_cx_down"
      ],
      "tags": [
        {
          "name": "Bluetooth"
        }
      ],
      "x-parser-unique-object-id": "mqtt_cx downlink"
    },
    "temps uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/open.messages.temps_up"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "temps uplink"
    },
    "set_temp downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.set_temp_down"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "set_temp downlink"
    },
    "set_temp uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.set_temp_up"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "set_temp uplink"
    },
    "set_temp_limits uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.set_temp_limits_up"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "set_temp_limits uplink"
    },
    "step uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.step_up"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "step uplink"
    },
    "step downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.step_down"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "step downlink"
    },
    "timer uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.timer_up"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "timer uplink"
    },
    "timer downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.timer_down"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "timer downlink"
    },
    "labels uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.labels_up"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "labels uplink"
    },
    "labels downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.labels_down"
      ],
      "tags": [
        {
          "name": "Cooking"
        }
      ],
      "x-parser-unique-object-id": "labels downlink"
    },
    "meat_alarm uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.meat_alarm_up"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "meat_alarm uplink"
    },
    "meat_alarm downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.meat_alarm_down"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "meat_alarm downlink"
    },
    "pit_alarm uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.pit_alarm_up"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "pit_alarm uplink"
    },
    "pit_alarm downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.pit_alarm_down"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "pit_alarm downlink"
    },
    "alarm_ack downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.alarm_ack_down"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "alarm_ack downlink"
    },
    "meat_alarm_triggered uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.meat_alarm_triggered_up"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "meat_alarm_triggered uplink"
    },
    "vent_advice uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.vent_advice_up"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "vent_advice uplink"
    },
    "probe_overtemp uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.probe_overtemp_up"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "probe_overtemp uplink"
    },
    "device_overtemp uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.device_overtemp_up"
      ],
      "tags": [
        {
          "name": "Alarms"
        }
      ],
      "x-parser-unique-object-id": "device_overtemp uplink"
    },
    "pid uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.pid_up"
      ],
      "tags": [
        {
          "name": "Fan Control"
        }
      ],
      "x-parser-unique-object-id": "pid uplink"
    },
    "pid downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.pid_down"
      ],
      "tags": [
        {
          "name": "Fan Control"
        }
      ],
      "x-parser-unique-object-id": "pid downlink"
    },
    "gpid uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.gpid_up"
      ],
      "tags": [
        {
          "name": "Fan Control"
        }
      ],
      "x-parser-unique-object-id": "gpid uplink"
    },
    "gpid downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.gpid_down"
      ],
      "tags": [
        {
          "name": "Fan Control"
        }
      ],
      "x-parser-unique-object-id": "gpid downlink"
    },
    "open_pit uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.open_pit_up"
      ],
      "tags": [
        {
          "name": "Fan Control"
        }
      ],
      "x-parser-unique-object-id": "open_pit uplink"
    },
    "open_pit downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.open_pit_down"
      ],
      "tags": [
        {
          "name": "Fan Control"
        }
      ],
      "x-parser-unique-object-id": "open_pit downlink"
    },
    "wifi uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "wifi uplink"
    },
    "wifi downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.wifi_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "wifi downlink"
    },
    "wifi_cx uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_cx_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "wifi_cx uplink"
    },
    "wifi_module uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_module_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "wifi_module uplink"
    },
    "wifi_module downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.wifi_module_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "wifi_module downlink"
    },
    "wifi_scan uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_scan_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "wifi_scan uplink"
    },
    "wifi_scan downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.wifi_scan_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "wifi_scan downlink"
    },
    "local_access uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.local_access_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "local_access uplink"
    },
    "local_access downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.local_access_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "local_access downlink"
    },
    "ble_cx uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.ble_cx_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "ble_cx uplink"
    },
    "ble_cx downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.ble_cx_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "ble_cx downlink"
    },
    "mqtt uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.mqtt_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "mqtt uplink"
    },
    "mqtt downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.mqtt_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "mqtt downlink"
    },
    "broker uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.broker_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "broker uplink"
    },
    "broker downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.broker_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "broker downlink"
    },
    "ip uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.ip_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "ip uplink"
    },
    "ip downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.ip_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "ip downlink"
    },
    "dns uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.dns_up"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "dns uplink"
    },
    "dns downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.dns_down"
      ],
      "tags": [
        {
          "name": "Network"
        }
      ],
      "x-parser-unique-object-id": "dns downlink"
    },
    "id uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.id_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "id uplink"
    },
    "id downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.id_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "id downlink"
    },
    "time uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/open.messages.time_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "time uplink"
    },
    "time downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.time_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "time downlink"
    },
    "state uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.state_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "state uplink"
    },
    "state downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.state_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "state downlink"
    },
    "sound uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.sound_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "sound uplink"
    },
    "sound downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.sound_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "sound downlink"
    },
    "reset downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.reset_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "reset downlink"
    },
    "log_level downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.log_level_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "log_level downlink"
    },
    "dl_start downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.dl_start_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "dl_start downlink"
    },
    "dl_progress uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.dl_progress_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "dl_progress uplink"
    },
    "device_temp uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.device_temp_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "device_temp uplink"
    },
    "dc_input uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.dc_input_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "dc_input uplink"
    },
    "sync downlink": {
      "action": "send",
      "channel": "$ref:$.channels.flameboss/{deviceId}/recv",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/recv.messages.sync_down"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "sync downlink"
    },
    "synced uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.synced_up"
      ],
      "tags": [
        {
          "name": "Device"
        }
      ],
      "x-parser-unique-object-id": "synced uplink"
    },
    "connected downlink": {
      "action": "send",
      "channel": "$ref:$.channels.user/{userId}/recv",
      "messages": [
        "$ref:$.channels.user/{userId}/recv.messages.connected_down"
      ],
      "tags": [
        {
          "name": "User"
        }
      ],
      "x-parser-unique-object-id": "connected downlink"
    },
    "connected uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.user/{userId}/recv",
      "messages": [
        "$ref:$.channels.user/{userId}/recv.messages.connected_up"
      ],
      "tags": [
        {
          "name": "User"
        }
      ],
      "x-parser-unique-object-id": "connected uplink"
    },
    "cook_note downlink": {
      "action": "send",
      "channel": "$ref:$.channels.user/{userId}/recv",
      "messages": [
        "$ref:$.channels.user/{userId}/recv.messages.cook_note_down"
      ],
      "tags": [
        {
          "name": "User"
        }
      ],
      "x-parser-unique-object-id": "cook_note downlink"
    },
    "opened uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.opened_up"
      ],
      "tags": [
        {
          "name": "Deprecated"
        }
      ],
      "x-parser-unique-object-id": "opened uplink"
    },
    "closed uplink": {
      "action": "receive",
      "channel": "$ref:$.channels.flameboss/{deviceId}/send/data",
      "messages": [
        "$ref:$.channels.flameboss/{deviceId}/send/data.messages.closed_up"
      ],
      "tags": [
        {
          "name": "Deprecated"
        }
      ],
      "x-parser-unique-object-id": "closed uplink"
    }
  },
  "components": {
    "messages": {
      "auth_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.auth_up",
      "auth_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.auth_down",
      "ping_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.ping_up",
      "pong_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.pong_down",
      "mqtt_cx_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.mqtt_cx_up",
      "mqtt_cx_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.mqtt_cx_down",
      "sync_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.sync_down",
      "dl_progress_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.dl_progress_up",
      "synced_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.synced_up",
      "alarm_ack_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.alarm_ack_down",
      "id_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.id_up",
      "id_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.id_down",
      "time_up": "$ref:$.channels.flameboss/{deviceId}/send/open.messages.time_up",
      "time_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.time_down",
      "dns_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.dns_up",
      "dns_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.dns_down",
      "ip_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.ip_up",
      "ip_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.ip_down",
      "temps_up": "$ref:$.channels.flameboss/{deviceId}/send/open.messages.temps_up",
      "set_temp_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.set_temp_up",
      "set_temp_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.set_temp_down",
      "wifi_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_up",
      "wifi_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.wifi_down",
      "wifi_cx_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_cx_up",
      "wifi_module_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_module_up",
      "local_access_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.local_access_up",
      "local_access_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.local_access_down",
      "mqtt_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.mqtt_up",
      "mqtt_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.mqtt_down",
      "ble_cx_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.ble_cx_up",
      "ble_cx_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.ble_cx_down",
      "broker_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.broker_up",
      "broker_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.broker_down",
      "meat_alarm_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.meat_alarm_up",
      "meat_alarm_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.meat_alarm_down",
      "set_temp_limits_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.set_temp_limits_up",
      "pit_alarm_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.pit_alarm_up",
      "pit_alarm_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.pit_alarm_down",
      "labels_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.labels_up",
      "labels_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.labels_down",
      "sound_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.sound_up",
      "sound_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.sound_down",
      "pid_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.pid_up",
      "pid_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.pid_down",
      "gpid_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.gpid_up",
      "gpid_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.gpid_down",
      "open_pit_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.open_pit_up",
      "open_pit_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.open_pit_down",
      "step_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.step_up",
      "step_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.step_down",
      "device_temp_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.device_temp_up",
      "dc_input_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.dc_input_up",
      "meat_alarm_triggered_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.meat_alarm_triggered_up",
      "vent_advice_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.vent_advice_up",
      "opened_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.opened_up",
      "closed_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.closed_up",
      "probe_overtemp_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.probe_overtemp_up",
      "device_overtemp_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.device_overtemp_up",
      "wifi_scan_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.wifi_scan_up",
      "wifi_scan_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.wifi_scan_down",
      "wifi_module_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.wifi_module_down",
      "timer_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.timer_up",
      "timer_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.timer_down",
      "reset_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.reset_down",
      "log_level_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.log_level_down",
      "dl_start_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.dl_start_down",
      "state_down": "$ref:$.channels.flameboss/{deviceId}/recv.messages.state_down",
      "state_up": "$ref:$.channels.flameboss/{deviceId}/send/data.messages.state_up",
      "connected_down": "$ref:$.channels.user/{userId}/recv.messages.connected_down",
      "connected_up": "$ref:$.channels.user/{userId}/recv.messages.connected_up",
      "cook_note_down": "$ref:$.channels.user/{userId}/recv.messages.cook_note_down"
    }
  },
  "x-parser-spec-parsed": true,
  "x-parser-api-version": 3,
  "x-parser-spec-stringified": true
};
    const config = {"show":{"sidebar":true},"sidebar":{"showOperations":"byOperationsTags"}};
    const appRoot = document.getElementById('root');
    AsyncApiStandalone.render(
        { schema, config, }, appRoot
    );
  