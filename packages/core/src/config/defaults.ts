import { DEFAULT_CONFIG_VALUES, type StupefyConfig } from "@stupefy/shared";

/**
 * Default values applied to optional and defaulted Stupefy configuration fields.
 * Built directly on top of {@link DEFAULT_CONFIG_VALUES} from `@stupefy/shared`.
 */
export const DEFAULT_CONFIG = {
  ...DEFAULT_CONFIG_VALUES,
  includeDrafts: false,
} as const;

/** Partial configuration input where `title` is required and defaulted fields may be omitted. */
export type StupefyConfigInput = Pick<StupefyConfig, "title"> &
  Partial<Omit<StupefyConfig, "title">>;

/**
 * Returns a complete {@link StupefyConfig} by merging user-provided overrides
 * with {@link DEFAULT_CONFIG}.
 */
export function createDefaultConfig(input: StupefyConfigInput): StupefyConfig {
  const { title, ...overrides } = input;
  const definedOverrides = Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => value !== undefined),
  ) as Partial<Omit<StupefyConfig, "title">>;

  return {
    ...DEFAULT_CONFIG,
    ...definedOverrides,
    title,
  };
}
