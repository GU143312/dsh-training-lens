import { TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

export class TrainingLensService extends TypertRemoteService {
  constructor(ctx, controller) {
    super(ctx, "trainingLens");
    this.controller = controller;
  }
  async control(request) {
    try {
      // The DSH gateway supplies this identity, never trust a field in the JSON.
      if (this.ctx.invocation?.peer?.principal?.kind !== "owner")
        throw new Error(
          "Only the DSH owner can use the launcher. / 请使用 DSH 所有者身份管理训练视窗。",
        );
      const data = JSON.parse(request);
      const fields = {
        status: [],
        stop: [],
        start: [],
        check: ["settings"],
        save: ["settings"],
        preparePython: ["settings"],
        confirmPython: ["ticket"],
        cancelPython: ["ticket"],
      };
      if (
        !data ||
        typeof data.action !== "string" ||
        !Object.hasOwn(fields, data.action) ||
        Object.keys(data).some(
          (key) => key !== "action" && !fields[data.action].includes(key),
        )
      )
        throw new Error("Invalid control request.");
      return JSON.stringify({
        ok: true,
        value: await this.controller.run(data.action, data),
      });
    } catch (error) {
      return JSON.stringify({ ok: false, message: error.message });
    }
  }
}
