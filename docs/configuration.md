# Configuration Reference

Stupefy supports project-level configuration through `stupefy.config` files. Configuration is loaded using `loadConfig()` from `@stupefy/core` and validated against the `StupefyConfig` schema from `@stupefy/shared`.

## Supported Configuration Files

Stupefy supports the following formats:

| File                  | Format                      |
| --------------------- | --------------------------- |
| `stupefy.config.json` | JSON                        |
| `stupefy.config.ts`   | TypeScript (default export) |
| `stupefy.config.js`   | JavaScript (default export) |

When multiple supported configuration files exist in the project root, Stupefy uses the first matching file in this order:

1. `stupefy.config.json`
2. `stupefy.config.ts`
3. `stupefy.config.js`

Only the specified project root is searched; configuration files in parent directories are not discovered automatically.

## Loading Configuration

Use the `loadConfig()` function:

```ts
import { loadConfig } from "@stupefy/core";

const config = await loadConfig();
```

By default, Stupefy searches for a configuration file in the current working directory.

You can specify a project root:

```ts
const config = await loadConfig({
  projectRoot: "/path/to/project",
});
```

You can also explicitly specify a configuration file:

```ts
const config = await loadConfig({
  projectRoot: "/path/to/project",
  configPath: "custom.config.json",
});
```

When `configPath` is provided, automatic discovery is bypassed. Relative paths are resolved against `projectRoot`.

## Default Configuration

If no configuration file is found, Stupefy creates and validates a default configuration.

The default site title is:

```ts
const config = {
  title: "My Stupefy Site",
};
```

Other unspecified options use the defaults defined by `createDefaultConfig()` and `DEFAULT_CONFIG_VALUES`.

## Path Resolution

The following directory options are resolved to absolute paths relative to `projectRoot`:

- `contentDir`
- `outputDir`
- `assetsDir`

For example, with a project root of `/my-project`:

| Config value            | Resolved path         |
| ----------------------- | --------------------- |
| `contentDir: "content"` | `/my-project/content` |
| `outputDir: "dist"`     | `/my-project/dist`    |
| `assetsDir: "assets"`   | `/my-project/assets`  |

Absolute directory paths remain unchanged.

## Validation

Configuration files are validated using the existing `StupefyConfig` schema and `validateConfig()` function.

Invalid configuration values cause configuration loading to fail with a validation error. Configuration loading also fails when an explicitly requested configuration file cannot be loaded.

Validation ensures that configuration values satisfy the expected types and constraints, including required fields such as a non-empty site title.

## API Reference

### `loadConfig(options?)`

Loads, validates, and resolves the project configuration.

| Option        | Type     | Description                                                                                   |
| ------------- | -------- | --------------------------------------------------------------------------------------------- |
| `projectRoot` | `string` | Project directory. Defaults to `process.cwd()`.                                               |
| `configPath`  | `string` | Optional explicit configuration file path. Relative paths are resolved against `projectRoot`. |

**Returns:** `Promise<StupefyConfig>`

The returned configuration contains validated values, with `contentDir`, `outputDir`, and `assetsDir` resolved to absolute paths.
