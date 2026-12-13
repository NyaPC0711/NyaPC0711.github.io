(() => {
    "use strict";

    const repository = "https://cdn.jsdelivr.net/gh/NyaPC0711/Canva-html-wallpapers@main/";
    const wallpapers = [
        { name: "Hiyori", directory: "hiyori-wallpaper" },
        { name: "Yomi", directory: "yomi-wallpaper" }
    ];
    const list = document.getElementById("wallpaperList");
    const frame = document.getElementById("travelWallpaper");
    const status = document.getElementById("travelStatus");
    const title = document.getElementById("travelTitle");
    const directoryLabel = document.querySelector(".travel-heading > p:last-child");
    let active = false;
    let controller;
    let selected = wallpapers[0];

    async function showWallpaper(wallpaper, button) {
        controller?.abort();
        controller = new AbortController();
        frame.srcdoc = "";
        frame.hidden = true;
        status.hidden = false;
        status.textContent = `正在加载 ${wallpaper.name}…`;
        title.textContent = wallpaper.name;
        directoryLabel.textContent = wallpaper.directory;
        list.querySelectorAll("button").forEach((item) => {
            item.setAttribute("aria-pressed", String(item === button));
        });

        const directory = `${repository}${wallpaper.directory}/`;
        try {
            const response = await fetch(`${directory}index.html`, { signal: controller.signal });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const html = await response.text();
            if (!active || controller.signal.aborted) return;

            frame.srcdoc = html.replace(/<head([^>]*)>/i, `<head$1><base href="${directory}">`);
            frame.title = wallpaper.name;
            frame.hidden = false;
            status.hidden = true;
        } catch (error) {
            if (error.name === "AbortError") return;
            status.textContent = `${wallpaper.name} 加载失败，请稍后重试。`;
            console.error("壁纸加载失败", error);
        }
    }

    wallpapers.forEach((wallpaper, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = wallpaper.name;
        button.setAttribute("aria-pressed", String(index === 0));
        button.addEventListener("click", () => {
            selected = wallpaper;
            showWallpaper(wallpaper, button);
        });
        list.append(button);
    });

    window.travelWallpapers = {
        open() {
            active = true;
            if (selected) {
                const button = Array.from(list.querySelectorAll("button"))
                    .find((item) => item.textContent === selected.name);
                showWallpaper(selected, button);
            }
        },
        close() {
            active = false;
            controller?.abort();
            frame.srcdoc = "";
            frame.hidden = true;
        }
    };
})();
