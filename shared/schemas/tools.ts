import type { FriglToolDefinition } from '../types/protocol';

/**
 * Authoritative catalog of FRIGL Roblox Studio tools exposed via MCP
 * and executed by the FRIGL Luau Studio plugin.
 *
 * Feasibility and limitation notes strictly reflect actual Roblox Studio
 * Plugin API capabilities (no simulated or fabricated operations).
 */
export const FRIGL_TOOLS: FriglToolDefinition[] = [
  // Project inspection
  {
    name: 'get_project_info',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Returns place name, PlaceId, GameId, Studio run state, and loaded service count.',
    parameters: [],
  },
  {
    name: 'get_project_hierarchy',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Returns an incremental tree of instances from a root service up to a bounded depth.',
    parameters: [
      { name: 'rootPath', type: 'string', required: false, description: 'Service or instance path (e.g. "ReplicatedStorage").' },
      { name: 'maxDepth', type: 'number', required: false, description: 'Traversal depth limit (default 3, max 6).' },
      { name: 'maxNodes', type: 'number', required: false, description: 'Maximum instances to return (default 250).' },
    ],
  },
  {
    name: 'get_instance_info',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Returns Name, ClassName, Parent, full path, child count, attributes, and core readable properties.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Full instance path from game root.' },
    ],
  },
  {
    name: 'search_instances',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Searches instances by name substring, ClassName, or both within a scoped root.',
    parameters: [
      { name: 'query', type: 'string', required: true, description: 'Case-insensitive name match.' },
      { name: 'className', type: 'string', required: false, description: 'Optional IsA() class filter.' },
      { name: 'rootPath', type: 'string', required: false, description: 'Scope search to this subtree.' },
    ],
  },
  {
    name: 'get_instance_children',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Lists direct children of an instance for lazy on-demand project exploration.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Target instance path.' },
    ],
  },
  {
    name: 'get_project_services',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Lists standard top-level Studio services and direct child counts.',
    parameters: [],
  },
  {
    name: 'get_project_summary',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Summarizes counts of scripts, modules, RemoteEvents, RemoteFunctions, ScreenGuis, and folders.',
    parameters: [],
  },
  {
    name: 'inspect_game_architecture',
    category: 'project',
    permission: 'read',
    feasibility: 'supported',
    description: 'Infers client/server boundaries, networking remotes, shared modules, and top-level systems from actual instances.',
    parameters: [],
  },

  // Script tools
  {
    name: 'list_scripts',
    category: 'script',
    permission: 'read',
    feasibility: 'supported',
    description: 'Lists Script, LocalScript, and ModuleScript instances with line counts and parent paths.',
    parameters: [
      { name: 'rootPath', type: 'string', required: false, description: 'Optional root service filter.' },
      { name: 'className', type: 'string', required: false, description: 'Script, LocalScript, or ModuleScript.' },
    ],
  },
  {
    name: 'read_script',
    category: 'script',
    permission: 'read',
    feasibility: 'supported',
    description: 'Reads Luau source code from a script using ScriptEditorService:GetEditorSource or Source fallback.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Path to the script instance.' },
    ],
  },
  {
    name: 'search_scripts',
    category: 'script',
    permission: 'read',
    feasibility: 'supported',
    description: 'Searches script source lines for a literal query across the project or a scoped subtree.',
    parameters: [
      { name: 'query', type: 'string', required: true, description: 'Search text.' },
      { name: 'rootPath', type: 'string', required: false, description: 'Optional service path filter.' },
      { name: 'maxMatches', type: 'number', required: false, description: 'Result cap (default 50).' },
    ],
  },
  {
    name: 'create_script',
    category: 'script',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a Script or LocalScript under the target parent with an undo waypoint.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Target parent instance path.' },
      { name: 'name', type: 'string', required: true, description: 'New script name.' },
      { name: 'scriptType', type: 'string', required: true, description: 'Script or LocalScript.' },
      { name: 'source', type: 'string', required: true, description: 'Luau source code.' },
    ],
  },
  {
    name: 'update_script',
    category: 'script',
    permission: 'sensitive',
    feasibility: 'supported',
    description: 'Replaces source code in an existing script. Requires user approval before overwriting existing work.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Path to the existing script.' },
      { name: 'source', type: 'string', required: true, description: 'Replacement Luau source code.' },
    ],
  },
  {
    name: 'create_module_script',
    category: 'script',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a ModuleScript with valid Luau source under the specified parent.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Target parent path.' },
      { name: 'name', type: 'string', required: true, description: 'Module name.' },
      { name: 'source', type: 'string', required: true, description: 'Luau module source.' },
    ],
  },
  {
    name: 'inspect_script_dependencies',
    category: 'script',
    permission: 'read',
    feasibility: 'supported',
    description: 'Statically parses require() expressions inside a script to map module dependencies.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Script path to analyze.' },
    ],
  },
  {
    name: 'find_script_references',
    category: 'script',
    permission: 'read',
    feasibility: 'supported',
    description: 'Finds scripts referencing a given module or RemoteEvent/RemoteFunction name.',
    parameters: [
      { name: 'symbol', type: 'string', required: true, description: 'Module or remote name to find.' },
    ],
  },
  {
    name: 'inspect_output_errors',
    category: 'script',
    permission: 'read',
    feasibility: 'supported',
    description: 'Returns recent error entries captured via LogService:GetLogHistory().',
    parameters: [
      { name: 'limit', type: 'number', required: false, description: 'Max entries (default 50).' },
    ],
  },

  // Instance tools
  {
    name: 'create_instance',
    category: 'instance',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a Roblox instance of a supported class with optional initial properties and undo waypoint.',
    parameters: [
      { name: 'className', type: 'string', required: true, description: 'Roblox class name (e.g. Folder, Part, RemoteEvent).' },
      { name: 'parentPath', type: 'string', required: true, description: 'Parent instance path.' },
      { name: 'name', type: 'string', required: true, description: 'Instance name.' },
      { name: 'properties', type: 'object', required: false, description: 'Optional map of serializable property values.' },
    ],
  },
  {
    name: 'delete_instance',
    category: 'instance',
    permission: 'sensitive',
    feasibility: 'supported',
    description: 'Deletes an instance with a ChangeHistoryService undo waypoint. Always requires explicit user approval.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Target instance path to remove.' },
    ],
  },
  {
    name: 'rename_instance',
    category: 'instance',
    permission: 'write',
    feasibility: 'supported',
    description: 'Renames an existing instance without altering its parent or children.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Target instance path.' },
      { name: 'newName', type: 'string', required: true, description: 'New Name value.' },
    ],
  },
  {
    name: 'move_instance',
    category: 'instance',
    permission: 'write',
    feasibility: 'supported',
    description: 'Reparents an instance to a new parent path.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Instance to move.' },
      { name: 'newParentPath', type: 'string', required: true, description: 'Destination parent path.' },
    ],
  },
  {
    name: 'clone_instance',
    category: 'instance',
    permission: 'write',
    feasibility: 'supported',
    description: 'Clones an instance and places the copy under a specified parent.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Source instance path.' },
      { name: 'parentPath', type: 'string', required: false, description: 'Optional destination parent.' },
      { name: 'newName', type: 'string', required: false, description: 'Optional clone name.' },
    ],
  },
  {
    name: 'set_instance_property',
    category: 'instance',
    permission: 'write',
    feasibility: 'supported',
    description: 'Updates a safe, supported property on an instance using type conversion (Color3, UDim2, Vector3, Enum).',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Instance path.' },
      { name: 'property', type: 'string', required: true, description: 'Property name.' },
      { name: 'value', type: 'any', required: true, description: 'JSON-encoded property value.' },
    ],
  },
  {
    name: 'get_instance_properties',
    category: 'instance',
    permission: 'read',
    feasibility: 'partial',
    description: 'Reads a safe whitelist of common properties for the target instance class.',
    limitationNote: 'Roblox Luau has no universal runtime reflection API; the plugin returns an explicit whitelist of readable properties per common class.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Instance path.' },
    ],
  },
  {
    name: 'set_instance_attribute',
    category: 'instance',
    permission: 'write',
    feasibility: 'supported',
    description: 'Sets a custom Attribute on an instance.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Instance path.' },
      { name: 'name', type: 'string', required: true, description: 'Attribute key.' },
      { name: 'value', type: 'any', required: true, description: 'Supported attribute value.' },
    ],
  },
  {
    name: 'get_instance_attributes',
    category: 'instance',
    permission: 'read',
    feasibility: 'supported',
    description: 'Reads all custom Attributes attached to an instance.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Instance path.' },
    ],
  },

  // UI tools
  {
    name: 'inspect_ui',
    category: 'ui',
    permission: 'read',
    feasibility: 'supported',
    description: 'Inspects UI properties (Size, Position, AnchorPoint, BackgroundColor3, Text, layout objects) for a GuiObject or ScreenGui.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'Path to ScreenGui or GuiObject.' },
    ],
  },
  {
    name: 'create_screen_gui',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a ScreenGui under StarterGui or specified parent.',
    parameters: [
      { name: 'name', type: 'string', required: true, description: 'ScreenGui name.' },
      { name: 'parentPath', type: 'string', required: false, description: 'Defaults to StarterGui.' },
      { name: 'resetOnSpawn', type: 'boolean', required: false, description: 'ResetOnSpawn setting.' },
    ],
  },
  {
    name: 'create_frame',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a Frame with optional UDim2 size, position, color, and UICorner/UIStroke.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Parent GUI path.' },
      { name: 'name', type: 'string', required: true, description: 'Frame name.' },
      { name: 'properties', type: 'object', required: false, description: 'Size, Position, BackgroundColor3, CornerRadius.' },
    ],
  },
  {
    name: 'create_text_label',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a TextLabel with text, typography, color, and layout sizing.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Parent GUI path.' },
      { name: 'name', type: 'string', required: true, description: 'Label name.' },
      { name: 'text', type: 'string', required: true, description: 'Displayed text.' },
    ],
  },
  {
    name: 'create_text_button',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a TextButton with label, size, color, and optional AutoButtonColor.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Parent GUI path.' },
      { name: 'name', type: 'string', required: true, description: 'Button name.' },
      { name: 'text', type: 'string', required: true, description: 'Button text.' },
    ],
  },
  {
    name: 'create_image_label',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates an ImageLabel with Image asset URI, ScaleType, and sizing.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Parent GUI path.' },
      { name: 'name', type: 'string', required: true, description: 'ImageLabel name.' },
      { name: 'image', type: 'string', required: false, description: 'rbxassetid:// URI.' },
    ],
  },
  {
    name: 'create_scrolling_frame',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Creates a ScrollingFrame with AutomaticCanvasSize support.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Parent GUI path.' },
      { name: 'name', type: 'string', required: true, description: 'ScrollingFrame name.' },
    ],
  },
  {
    name: 'set_ui_properties',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Applies validated UI layout and visual properties to an existing GuiObject.',
    parameters: [
      { name: 'path', type: 'string', required: true, description: 'GuiObject path.' },
      { name: 'properties', type: 'object', required: true, description: 'Map of UI properties to update.' },
    ],
  },
  {
    name: 'create_ui_layout',
    category: 'ui',
    permission: 'write',
    feasibility: 'supported',
    description: 'Adds a UIListLayout, UIGridLayout, UIPadding, UICorner, UIStroke, or UIGradient.',
    parameters: [
      { name: 'parentPath', type: 'string', required: true, description: 'Target GuiObject path.' },
      { name: 'layoutClass', type: 'string', required: true, description: 'Layout or modifier class name.' },
    ],
  },
  {
    name: 'inspect_ui_hierarchy',
    category: 'ui',
    permission: 'read',
    feasibility: 'supported',
    description: 'Returns the full UI tree under StarterGui or a specified ScreenGui.',
    parameters: [
      { name: 'rootPath', type: 'string', required: false, description: 'Defaults to StarterGui.' },
    ],
  },

  // Testing tools
  {
    name: 'start_playtest',
    category: 'testing',
    permission: 'sensitive',
    feasibility: 'unsupported',
    description: 'Attempts to start a Studio Play session (unsupported by public Plugin API).',
    limitationNote: 'Roblox Studio does not expose a public, supported Luau Plugin API to programmatically trigger Play/Run sessions from Edit mode. Start playtests manually in Studio and inspect output via read_output.',
    parameters: [],
  },
  {
    name: 'stop_playtest',
    category: 'testing',
    permission: 'sensitive',
    feasibility: 'unsupported',
    description: 'Attempts to stop an active Studio Play session (unsupported by public Plugin API).',
    limitationNote: 'Stopping an active Studio Play session cannot be reliably invoked from a standard third-party Luau plugin without Studio internal privileges.',
    parameters: [],
  },
  {
    name: 'inspect_playtest_state',
    category: 'testing',
    permission: 'read',
    feasibility: 'supported',
    description: 'Reports RunService:IsEdit(), IsRunMode(), IsRunning(), IsClient(), and IsServer().',
    parameters: [],
  },
  {
    name: 'read_output',
    category: 'testing',
    permission: 'read',
    feasibility: 'supported',
    description: 'Reads recent Studio output log messages via LogService:GetLogHistory().',
    parameters: [
      { name: 'limit', type: 'number', required: false, description: 'Max messages to return (default 50).' },
    ],
  },
  {
    name: 'inspect_errors',
    category: 'testing',
    permission: 'read',
    feasibility: 'supported',
    description: 'Filters LogService history to MessageError entries.',
    parameters: [
      { name: 'limit', type: 'number', required: false, description: 'Max errors (default 50).' },
    ],
  },
  {
    name: 'inspect_warnings',
    category: 'testing',
    permission: 'read',
    feasibility: 'supported',
    description: 'Filters LogService history to MessageWarning entries.',
    parameters: [
      { name: 'limit', type: 'number', required: false, description: 'Max warnings (default 50).' },
    ],
  },

  // Assets & file staging
  {
    name: 'inspect_assets',
    category: 'assets',
    permission: 'read',
    feasibility: 'partial',
    description: 'Inspects asset URI references already used by instances inside the open place.',
    limitationNote: 'Reads asset URI references (MeshId, TextureID, SoundId, Image) already present in the place. Cannot browse private Roblox Creator Inventory without separate OAuth/Open Cloud.',
    parameters: [
      { name: 'rootPath', type: 'string', required: false, description: 'Optional scope root.' },
    ],
  },
  {
    name: 'stage_file_install',
    category: 'files',
    permission: 'write',
    feasibility: 'supported',
    description: 'Prepares a staged installation plan for Luau source and JSON config files, detecting conflicts before writing.',
    parameters: [
      { name: 'files', type: 'array', required: true, description: 'Array of target service, filename, class, and content entries.' },
    ],
  },
  {
    name: 'apply_staged_install',
    category: 'files',
    permission: 'sensitive',
    feasibility: 'supported',
    description: 'Applies an approved staged install plan with a ChangeHistoryService undo waypoint. Overwrites require explicit user approval.',
    parameters: [
      { name: 'planId', type: 'string', required: true, description: 'ID returned by stage_file_install.' },
    ],
  },
  {
    name: 'publish_experience',
    category: 'files',
    permission: 'blocked',
    feasibility: 'unsupported',
    description: 'Permanently blocked safety stub preventing automatic publishing to Roblox.',
    limitationNote: 'Automatic publishing is permanently disabled by FRIGL safety policy. Publish experiences manually inside Roblox Studio.',
    parameters: [],
  },
];

export const TOOL_CATEGORY_LABELS: Record<FriglToolDefinition['category'], string> = {
  project: 'Project inspection',
  script: 'Script tools',
  instance: 'Instance tools',
  ui: 'UI tools',
  testing: 'Testing tools',
  assets: 'Asset tools',
  files: 'File staging',
};
