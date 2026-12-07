import { type ToolSet } from 'ai';

export type AgentRunRestrictedToolset = {
  registryToolNames: readonly string[];
  extraTools: ToolSet;
};
