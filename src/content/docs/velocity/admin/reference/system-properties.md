---
title: System properties
description: Documentation for the system properties and environment variables Velocity may check.
slug: velocity/reference/system-properties
---

These system properties and environment variables can be set when you start your server allowing for the configuration of various settings.

:::danger[Danger Ahead]

Setting flags for the JVM can alter how it operates and the same goes for the Velocity server.
If you are unsure about what a flag does, it is recommended that you **do not use it**.

:::

## How they work

System properties are set when you start your server. For example, if you are using a `.bat` or a `.sh` file to start your server, you can add the system properties to
the file. For example:

```bash
java -Dvelocity.packet-decode-logging=true -jar velocity.jar
```

:::note

Some of Velocity's system properties contain a `.` character in their name. When using PowerShell, these will require wrapping in quotes.
i.e. `"-Dvelocity.packet-decode-logging=true"`

:::

Where a `-D` is used to set a system property, and the system property is `velocity.packet-decode-logging` with a value of `true`.
Otherwise, just add them to the start command.

:::note

The default value shown may not be set for the property but will only be used by Velocity if it is not explicitly set.

:::

## List of system properties

#### auth.forceSecureProfiles

- **default**: `true`
- **description**: Overrides `force-key-authentication` from the config. If not set, it will be automatically set to the current config value.

#### mojang.sessionserver

- **default**: `https://sessionserver.mojang.com/session/minecraft/hasJoined`
- **description**: Full URL of the `hasJoined` endpoint on the session server used for authentication.

#### velocity.natives-tmpdir

- **default**: `unset`
- **description**: Sets the directory that the native compression and encryption libraries are extracted to before they are loaded. The directory must already exist. This is useful if the default temporary directory of the JVM is mounted as `noexec`. If set, it also overrides `io.netty.native.workdir`, so Netty's native libraries are extracted there as well.

#### velocity.max-known-packs

- **default**: `64`
- **description**: Limits known packs to the Vanilla default to prevent crashing Velocity.

#### velocity.max-clientside-plugin-channels

- **default**: `1024`
- **description**: Limits the plugin messaging channels registered by the client, as both Velocity and the backend servers need to keep track of them.

#### velocity.max-packets-per-flush

- **default**: `8192`
- **description**: The max amount of packets before the queue is flushed automatically.

#### velocity.log-server-backpressure

- **default**: `false`
- **description**: Whether Velocity should log if the server connection is writable and thus if the player connection will be auto-read.

#### velocity.packet-decode-logging

- **default**: `false`
- **description**: Whether packet decoding errors should be logged extensively.

#### velocity.skip-uncompressed-packet-size-validation

- **default**: `false`
- **description**: Whether to skip the validation of uncompressed packet sizes, this is useful to allow modded setups to send uncompressed packets over the threshold.

#### velocity.increased-compression-cap

- **default**: `false`
- **description**: Whether the maximum uncompressed packet size should be set to its maximum supported limit (128 MiB) instead of the default limits (8 MiB for packets sent by the server, 2 MiB for packets sent by the client).

#### velocity.disable-native-transport

- **default**: `false`
- **description**: Whether to disable Netty's native transport methods like the io_uring support and Epoll. If set to true, Velocity will use Java's NIO transport instead.

#### velocity.enable-iouring-transport

- **default**: `false`
- **description**: Enables Netty's io_uring transport when set to true. By default, Velocity only uses the Epoll (on Linux) and kqueue (on macOS) native transports. This property does not override the `velocity.disable-native-transport` property.

#### velocity.natives-disabled

- **default**: `false`
- **description**: Whether to disable the native libraries used for compression and encryption. If set to true, Velocity will use the slower Java implementations instead. This does not affect Netty's native transports, see [`velocity.disable-native-transport`](#velocitydisable-native-transport).

#### velocity.legacyChatMaxServerboundLength

- **default**: `100`
- **description**: Overrides the max chat input length for versions below 1.11. This is useful for mods that backport the modern chat limit of `256`.

#### velocity.pre-shutdown-timeout

- **default**: `10`
- **description**: The timeout in seconds for the handling of [](jd:velocity:com.velocitypowered.api.event.proxy.ProxyPreShutdownEvent), players are disconnected after the timeout elapses.

#### velocity.strictErrorHandling

- **default**: `true`
- **description**: Whether the client should disconnect on packet errors. Temporarily added in MC 1.20.5 and removed in 1.21.2 to help modded servers transition to this change.

#### velocity.maximum-play-queue-size

- **default**: `134217728` (128 MiB)
- **description**: The maximum size of the queue (in bytes) that holds pending PLAY state packets sent to the client while it is in the CONFIG state.

#### velocity.max-plugin-message-payload-size

- **default**: `unset`
- **description**: The maximum allowed size of plugin message packets in bytes, regardless of their direction. If set, it overrides both of the direction-specific properties below.

#### velocity.max-plugin-message-payload-size.serverbound

- **default**: `32767`
- **description**: The maximum allowed size of plugin message packets sent by the client in bytes.

#### velocity.max-plugin-message-payload-size.clientbound

- **default**: `1048576` (1 MiB)
- **description**: The maximum allowed size of plugin message packets sent by the backend server in bytes.

#### velocity.max-login-plugin-response-payload-size

- **default**: `1048576` (1 MiB)
- **description**: The maximum allowed size of login plugin response packets in bytes.

#### velocity.max-queued-login-plugin-messages

- **default**: `1024`
- **description**: The maximum number of plugin messages that are queued for a player who has not finished joining a server yet. The player is disconnected if the limit is exceeded.

#### velocity.max-queued-login-plugin-message-bytes

- **default**: `4194304` (4 MiB)
- **description**: The maximum total size (in bytes) of the plugin messages that are queued for a player who has not finished joining a server yet. The player is disconnected if the limit is exceeded.

#### velocity.login-timeout

- **default**: `30000`
- **description**: The time (in milliseconds) that a client has to complete the login before it is disconnected. A value of `0` or lower disables the timeout.

## List of environment variables

#### VELOCITY_FORWARDING_SECRET

- **default**: `unset`
- **description**: Overrides the forwarding secret inside the [`forwarding-secret-file`](/velocity/configuration#root-section).
