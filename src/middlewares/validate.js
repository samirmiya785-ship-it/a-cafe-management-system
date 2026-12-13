export function validate({ body, params, query } = {}) {
  return (req, res, next) => {
    const sources = [
      ["body", body, req.body ?? {}],
      ["params", params, req.params ?? {}],
      ["query", query, req.query ?? {}],
    ];
    const errors = [];

    for (const [sourceName, schema, sourceData] of sources) {
      if (!schema) {
        continue;
      }

      const result = schema.safeParse(sourceData);

      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            path: [sourceName, ...issue.path],
            message: issue.message,
          });
        }
        continue;
      }

      if (sourceName === "body") {
        req.body = result.data;
      } else if (sourceName === "params") {
        req.params = result.data;
      } else {
        req.query = result.data;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    return next();
  };
}
