---
title: Logging in your plugin
description: How to choose a logger, write useful log messages, and route plugin logs to a separate file.
slug: paper/dev/logging
---

Logging is how server operators and plugin developers find out what a plugin is doing. Paper uses
[SLF4J](https://www.slf4j.org/) as the logging API and [Log4j 2](https://logging.apache.org/log4j/2.x/) as the
implementation.

## Choosing a logger

Paper exposes several logging methods on [`Plugin`](jd:paper:org.bukkit.plugin.Plugin):

| Method | Logger type | Recommendation |
| --- | --- | --- |
| [`getSLF4JLogger()`](jd:paper:org.bukkit.plugin.Plugin#getSLF4JLogger()) | `org.slf4j.Logger` | Use this for new plugin code. |
| [`getComponentLogger()`](jd:paper:org.bukkit.plugin.Plugin#getComponentLogger()) | `ComponentLogger` | Use this when you want to log Adventure Components. |
| [`getLogger()`](jd:paper:org.bukkit.plugin.Plugin#getLogger()) | `java.util.logging.Logger` | Legacy Bukkit API. Use it only for compatibility. |
| [`getLog4JLogger()`](jd:paper:org.bukkit.plugin.Plugin#getLog4JLogger()) | `org.apache.logging.log4j.Logger` | Deprecated. Use `getSLF4JLogger()` instead. |

`System.out` is not a logger. It bypasses log levels, the server's logging configuration, and the log file, so
avoid it in plugin code.

For most plugins, `getSLF4JLogger()` is the right choice:

```java title="ExamplePlugin.java"
public final class ExamplePlugin extends JavaPlugin {

    @Override
    public void onEnable() {
        getSLF4JLogger().info("Enabled with {} loaded worlds", getServer().getWorlds().size());
    }

}
```

If you need to log a message containing clickable or colored text, use `getComponentLogger()` instead:

```java title="ExamplePlugin.java"
getComponentLogger().info(Component.text("Enabled", NamedTextColor.GREEN));
```

The SLF4J and Log4j 2 loggers are named after the plugin's main class. The legacy `getLogger()` logger also adds
the plugin's name to every message.

## Writing useful log messages

Use parameterized messages instead of string concatenation:

```java
getSLF4JLogger().info("Loaded {} items from {}", itemCount, sourceFile);
```

To log an exception with a parameterized message, fill every placeholder and pass the exception as an extra final
argument. SLF4J only treats a trailing `Throwable` as the exception when there are more arguments than placeholders.
The following has one placeholder and two arguments, so the exception is logged with its stack trace:

```java
getSLF4JLogger().warn("Could not load {}", sourceFile, exception);
```

If there are no placeholders, use the `(String, Throwable)` overload. A call such as
`warn("Could not load {}", exception)` passes the exception as the placeholder value and logs no stack trace.

`getComponentLogger()` accepts the same SLF4J calls and also has overloads that take a `Component` as the message.
Use those overloads when the message needs styling; plain string messages work as they do with `getSLF4JLogger()`.
Do not log passwords, tokens, or other secrets.

### Choosing a log level

Log levels describe how important a message is:

| Level | Use it for |
| --- | --- |
| `TRACE` | Very detailed diagnostics, such as individual packet or tick processing. |
| `DEBUG` | Information that helps diagnose problems but is not needed during normal operation. |
| `INFO` | Startup, shutdown, and successful operations worth reporting. |
| `WARN` | Something unexpected happened, but the plugin recovered or can continue. |
| `ERROR` | An operation failed and needs attention. Include the exception. |

Paper's default root level is `INFO`, so `DEBUG` and `TRACE` messages are hidden unless the logging configuration
enables them. Keep useful debug messages in your code instead of removing them after an investigation; they are
there for the next time someone needs to diagnose the same problem. Avoid logging on every tick or for every
block update unless the message is at a level that is off by default.

## Routing a plugin's logs to a separate file

The server's Log4j 2 configuration is global and is initialized before any plugin loads. A `log4j2.xml` placed
inside a plugin JAR is **not** loaded automatically. To send your plugin's messages to a separate file, add a
logger and a file appender to the server's Log4j 2 configuration.

The logger name is the value of `getLogger().getName()`, which is the plugin's main class, such as
`com.example.ExamplePlugin`. Add an appender like this to the server's configuration:

```xml title="log4j2.xml"
<Appenders>
    <!-- Keep the server's existing appenders. -->
    <RollingRandomAccessFile name="ExamplePluginFile"
                             fileName="plugins/ExamplePlugin/logs/latest.log"
                             filePattern="plugins/ExamplePlugin/logs/%d{yyyy-MM-dd}-%i.log.gz">
        <PatternLayout pattern="[%d{HH:mm:ss}] [%t/%level]: [%logger] %msg%n%xEx{full}" />
        <Policies>
            <TimeBasedTriggeringPolicy />
            <OnStartupTriggeringPolicy />
        </Policies>
        <DefaultRolloverStrategy max="1000" />
    </RollingRandomAccessFile>
</Appenders>
```

Then route the plugin's logger to that appender:

```xml title="log4j2.xml"
<Loggers>
    <Logger name="com.example.ExamplePlugin" additivity="true">
        <AppenderRef ref="ExamplePluginFile" />
    </Logger>
    <!-- Keep the server's existing root logger configuration. -->
</Loggers>
```

`additivity="true"` is the default and means the message is also sent to the server's root logger, so it still
appears in the console and `logs/latest.log`. Set `additivity="false"` if you only want the message in your
plugin's file, but remember that server operators will no longer see those messages in the main log.

To use a configuration file outside the server JAR, start the server with the
[`log4j.configurationFile`](https://logging.apache.org/log4j/2.x/manual/configuration.html#ConfigurationSyntax)
system property pointing at it. That file replaces Paper's built-in configuration, so keep Paper's console and
`logs/latest.log` appenders as well as any server-specific loggers and filters. A configuration that only adds
the plugin appender above is not a complete replacement.

:::tip

You can enable `DEBUG` for just your plugin by adding a logger entry with `level="debug"` for the plugin's main
class to the server's logging configuration. This keeps the change limited to your plugin.

:::

If you need more control over the format, rotation, or filtering, see the
[Log4j 2 configuration documentation](https://logging.apache.org/log4j/2.x/manual/configuration.html).

## See also

- [Debugging your plugin](/paper/dev/debugging)
