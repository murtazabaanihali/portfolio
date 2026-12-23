const PROGRESS_DELAY_MS = 120;

// Subtle top navigation progress bar (only appears if a transition takes > 120ms)
const progressEl = document.createElement("div");
progressEl.className =
    "pointer-events-none fixed inset-x-0 top-0 z-[70] h-0.5 origin-left scale-x-0 bg-primary opacity-0 [transition:transform_220ms_cubic-bezier(0.22,1,0.36,1),opacity_180ms_ease] data-[state=loading]:scale-x-[0.28] data-[state=loading]:opacity-[0.85] data-[state=trickling]:scale-x-[0.68] data-[state=trickling]:opacity-[0.85] data-[state=done]:scale-x-100 data-[state=done]:[transition:transform_140ms_ease-out,opacity_240ms_ease_80ms] motion-reduce:hidden";
progressEl.setAttribute("aria-hidden", "true");
document.body.appendChild(progressEl);

let progressShowTimer: number | undefined;
let progressHideTimer: number | undefined;
let progressTrickleTimer: number | undefined;

export function startProgress() {
    window.clearTimeout(progressShowTimer);
    window.clearTimeout(progressHideTimer);
    window.clearTimeout(progressTrickleTimer);
    progressShowTimer = window.setTimeout(() => {
        progressEl.dataset.state = "loading";
        progressTrickleTimer = window.setTimeout(() => {
            progressEl.dataset.state = "trickling";
        }, 260);
    }, PROGRESS_DELAY_MS);
}

export function finishProgress() {
    window.clearTimeout(progressShowTimer);
    window.clearTimeout(progressTrickleTimer);
    const state = progressEl.dataset.state;
    if (state !== "loading" && state !== "trickling") {
        delete progressEl.dataset.state;
        return;
    }
    progressEl.dataset.state = "done";
    progressHideTimer = window.setTimeout(() => {
        delete progressEl.dataset.state;
    }, 340);
}
