import { connectStudio } from "./index.js";

export function connectProjectPage(options, { direct = false } = {}) {
  const query = new URLSearchParams(location.search);
  const preview = query.has("studioVersion") && query.get("studioProject") === options.project;
  const inline = window === parent && !preview && (direct || query.get("project") === options.project);
  const host = connectStudio({ ...options, inline });
  if (inline) {
    import("../src/project-tools.jsx").then(({ mountProjectTools }) => {
      mountProjectTools(options.project, host);
    });
  }
}
