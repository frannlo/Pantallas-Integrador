(function(){
  const select = document.getElementById("theme-select");
  if (!select) return;

  var saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") {
    select.value = saved;
  } else {
    select.value = "system";
  }

  select.addEventListener("change", function(){
    var val = this.value;
    if (val === "system") {
      localStorage.removeItem("theme");
      document.documentElement.removeAttribute("data-theme");
    } else {
      localStorage.setItem("theme", val);
      document.documentElement.setAttribute("data-theme", val);
    }
  });

  if (window.lucide) window.lucide.createIcons();
})();