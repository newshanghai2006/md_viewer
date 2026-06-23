(function () {
  if (!window.markdownit) {
    throw new Error("markdown-it is not loaded. Run npm install and restart mdview.");
  }

  const md = window.markdownit({
    html: false,
    linkify: true,
    typographer: true,
    breaks: false
  });

  md.renderer.rules.link_open = function (tokens, index, options, env, self) {
    const token = tokens[index];
    const targetIndex = token.attrIndex("target");
    const relIndex = token.attrIndex("rel");

    if (targetIndex < 0) token.attrPush(["target", "_blank"]);
    else token.attrs[targetIndex][1] = "_blank";

    if (relIndex < 0) token.attrPush(["rel", "noreferrer"]);
    else token.attrs[relIndex][1] = "noreferrer";

    return self.renderToken(tokens, index, options);
  };

  function renderTaskLists(html) {
    return html.replace(
      /<li>\s*\[([ xX])\]\s+/g,
      (_, checked) => `<li class="task-list-item"><input type="checkbox" disabled${checked.toLowerCase() === "x" ? " checked" : ""}>`
    );
  }

  function render(markdown) {
    return renderTaskLists(md.render(String(markdown)));
  }

  window.MarkdownRenderer = { render };
})();
