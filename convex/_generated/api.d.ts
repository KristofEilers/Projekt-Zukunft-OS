/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analyses from "../analyses.js";
import type * as cases from "../cases.js";
import type * as categories from "../categories.js";
import type * as entries from "../entries.js";
import type * as goals from "../goals.js";
import type * as lessons from "../lessons.js";
import type * as links from "../links.js";
import type * as methods from "../methods.js";
import type * as profile from "../profile.js";
import type * as questions from "../questions.js";
import type * as reviews from "../reviews.js";
import type * as roles from "../roles.js";
import type * as seed from "../seed.js";
import type * as seedContent from "../seedContent.js";
import type * as sessions from "../sessions.js";
import type * as settings from "../settings.js";
import type * as tags from "../tags.js";
import type * as validators from "../validators.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analyses: typeof analyses;
  cases: typeof cases;
  categories: typeof categories;
  entries: typeof entries;
  goals: typeof goals;
  lessons: typeof lessons;
  links: typeof links;
  methods: typeof methods;
  profile: typeof profile;
  questions: typeof questions;
  reviews: typeof reviews;
  roles: typeof roles;
  seed: typeof seed;
  seedContent: typeof seedContent;
  sessions: typeof sessions;
  settings: typeof settings;
  tags: typeof tags;
  validators: typeof validators;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
