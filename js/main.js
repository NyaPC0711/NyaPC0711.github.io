(() => {
    "use strict";

    const body = document.body;
    const menuToggle = document.getElementById("menuToggle");
    const menuItems = Array.from(document.querySelectorAll(".menu-item"));

    const homeProfile = document.querySelector(".profile");
    const musicPage = document.getElementById("musicPage");
    const travelPage = document.getElementById("travelPage");
    const pages = new Map([
        ["home", homeProfile],
        ["music", musicPage],
        ["travel", travelPage]
    ]);
    const bgSwitcher = document.querySelector(".bg-switcher");
    const mainFrame = document.querySelector(".main-frame");

    const backdrop = document.getElementById("backdrop");
    const backgroundLayers = backdrop
        ? Array.from(backdrop.querySelectorAll(".backdrop-layer"))
        : [];
    const toast = document.getElementById("toast");
    const dots = Array.from(document.querySelectorAll(".bg-dot"));

    const BG_KEY = "nyapc-background";
    let toastTimer = 0;
    let pageLock = false;
    let pendingPage = null;

    function onceAnimationEnd(element, animationName, callback) {
        if (!element) {
            callback();
            return;
        }

        const handler = (event) => {
            if (event.animationName !== animationName) return;
            element.removeEventListener("animationend", handler);
            callback();
        };

        element.addEventListener("animationend", handler);
    }

    function setMenuCollapsed(collapsed) {
        body.classList.toggle("menu-collapsed", collapsed);

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", String(!collapsed));
        }
    }

    function showToast(message) {
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("is-visible", "show");

        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            toast.classList.remove("is-visible", "show");
        }, 2200);
    }

    function setPage(page) {
        if (!pages.has(page)) return;
        if (page === body.dataset.page && !pageLock) return;

        if (pageLock) {
            pendingPage = page;
            return;
        }

        applyPage(page);
    }

    function applyPage(page) {
        pageLock = true;

        const previousPage = body.dataset.page;
        const nextContent = pages.get(page);
        const currentContent = pages.get(previousPage);
        const isHome = page === "home";

        body.dataset.page = page;

        if (previousPage === "travel") window.travelWallpapers.close();
        if (page === "travel") window.travelWallpapers.open();

        menuItems.forEach((item) => {
            const active = item.dataset.page === page;
            item.classList.toggle("is-active", active);
            item.classList.toggle("active", active);
        });

        const finish = () => {
            pageLock = false;

            if (pendingPage && pendingPage !== body.dataset.page) {
                const next = pendingPage;
                pendingPage = null;
                setPage(next);
            }
        };

        const reveal = (didSwitch) => {
            if (bgSwitcher) {
                bgSwitcher.hidden = !isHome;
                bgSwitcher.style.display = isHome ? "" : "none";
            }

            if (nextContent) {
                nextContent.hidden = false;
                nextContent.style.display = "";
                nextContent.classList.add("page-entering");
            }

            if (didSwitch && mainFrame) {
                mainFrame.classList.remove("frame-leaving");
                mainFrame.classList.add("frame-entering");
            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

            onceAnimationEnd(nextContent, "page-enter", () => {
                if (mainFrame) {
                    mainFrame.classList.remove("frame-entering");
                }
                finish();
            });
        };

        if (currentContent && !currentContent.hidden) {
            currentContent.classList.add("page-leaving");

            if (mainFrame) {
                mainFrame.classList.remove("frame-entering");
                mainFrame.classList.add("frame-leaving");
            }

            onceAnimationEnd(currentContent, "page-leave", () => {
                currentContent.classList.remove("page-leaving");
                currentContent.hidden = true;
                currentContent.style.display = "none";
                reveal(true);
            });
        } else {
            reveal(false);
        }
    }

    function setBackground(path, save) {
        if (!path || !backdrop) return;

        const activeLayer = backgroundLayers.find((layer) =>
            layer.classList.contains("is-active")
        );
        const nextLayer = backgroundLayers.find((layer) => layer !== activeLayer);

        if (activeLayer && nextLayer && activeLayer.dataset.bg !== path) {
            nextLayer.style.backgroundImage = `url("${path}")`;
            nextLayer.dataset.bg = path;
            nextLayer.classList.add("is-active");
            activeLayer.classList.remove("is-active");
        }

        dots.forEach((dot) => {
            const active = dot.dataset.bg === path;

            dot.classList.toggle("is-active", active);
            dot.classList.toggle("active", active);
            dot.setAttribute("aria-pressed", String(active));
        });

        if (save) {
            try {
                localStorage.setItem(BG_KEY, path);
            } catch (error) {
                console.warn("背景记忆保存失败", error);
            }
        }
    }

    pages.forEach((page) => {
        page?.addEventListener("animationend", (event) => {
            if (event.animationName === "page-enter") {
                page.classList.remove("page-entering");
            }
        });
    });

    if (menuToggle) {
        menuToggle.addEventListener("click", () => {
            setMenuCollapsed(!body.classList.contains("menu-collapsed"));
        });
    }

    menuItems.forEach((item) => {
        item.addEventListener("click", () => {
            const page = item.dataset.page;

            if (pages.has(page)) {
                setPage(page);
                return;
            }

            showToast("该功能尚未开发，敬请期待～");
        });
    });

    dots.forEach((dot) => {
        dot.addEventListener("click", () => {
            setBackground(dot.dataset.bg, true);
        });
    });

    // 初始化
    setMenuCollapsed(true);
    setPage("home");

    let savedBackground = null;

    try {
        savedBackground = localStorage.getItem(BG_KEY);
    } catch (error) {
        console.warn("背景记忆读取失败", error);
    }

    const initialDot =
        dots.find((dot) => dot.dataset.bg === savedBackground) ||
        dots[0];

    if (initialDot) {
        setBackground(initialDot.dataset.bg, false);
    }
})();
