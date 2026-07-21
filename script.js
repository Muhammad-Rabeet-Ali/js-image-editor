const filtersContainer = document.querySelector(".filters");
const imageCanvas = document.getElementById("image-canvas");
const imageInput = document.querySelector("#file-input");
const canvasCtx = imageCanvas.getContext("2d");
const resetBtn = document.querySelector("#reset-img");
const dowlandBtn = document.querySelector("#dowland-img");
const presetsContainer = document.querySelector(".presets");

const confirmModal = document.getElementById("confirm-modal");
const modalSaveBtn = document.getElementById("modal-save");
const modalDiscardBtn = document.getElementById("modal-discard");

let file = null;
let image = null;
let pendingAction = null;

let filters = {
    Brightness: {
        value: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    Contrast: {
        value: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    Saturation: {
        value: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    hueRotation: {
        value: 0,
        min: 0,
        max: 360,
        unit: 'deg'
    },
    Blur: {
        value: 0,
        min: 0,
        max: 20,
        unit: 'px'
    },
    Grayscale: {
        value: 0,
        min: 0,
        max: 100,
        unit: '%'
    },
    Sepia: {
        value: 0,
        min: 0,
        max: 100,
        unit: '%'
    },
    Opacity: {
        value: 100,
        min: 0,
        max: 200,
        unit: '%'
    },
    Invert: {
        value: 0,
        min: 0,
        max: 100,
        unit: '%'
    }
};

window.addEventListener("beforeunload", (e) => {
    if (image) {
        e.preventDefault();
        e.returnValue = "";
    }
});

function showModal(onConfirm) {
    pendingAction = onConfirm;
    confirmModal.classList.add("active");
}

function hideModal() {
    confirmModal.classList.remove("active");
    pendingAction = null;
}

modalSaveBtn.addEventListener("click", () => {
    downloadImage();
    if (pendingAction) pendingAction();
    hideModal();
});

modalDiscardBtn.addEventListener("click", () => {
    if (pendingAction) pendingAction();
    hideModal();
});

function createFilterElement(name, unit, value, min, max) {
    const div = document.createElement("div");
    div.classList.add("filter");

    const p = document.createElement("p");
    p.textContent = name;

    const inp = document.createElement("input");
    inp.type = "range";
    inp.min = min;
    inp.max = max;
    inp.unit = unit;
    inp.value = value;
    inp.id = name;

    div.appendChild(p);
    div.appendChild(inp);

    inp.addEventListener("input", (event) => {
        filters[name].value = event.target.value;
        applyFilters();
        document.querySelectorAll(".preset-btn").forEach(btn => btn.classList.remove("active"));
    });

    return div;
}

function createFilters() {
    filtersContainer.innerHTML = "";
    Object.keys(filters).forEach(filter => {
        const filterElement = createFilterElement(
            filter,
            filters[filter].unit,
            filters[filter].value,
            filters[filter].min,
            filters[filter].max
        );
        filtersContainer.appendChild(filterElement);
    });
}
createFilters();

function updateSliderUI() {
    Object.keys(filters).forEach(key => {
        const slider = document.getElementById(key);
        if (slider) {
            slider.value = filters[key].value;
        }
    });
}

function loadImageFile(selectedFile) {
    file = selectedFile;
    const imagePlaceholder = document.querySelector("#placeholder");
    imagePlaceholder.style.display = "none";

    const img = new Image();
    img.src = URL.createObjectURL(file);

    img.onload = () => {
        image = img;
        imageCanvas.width = img.width;
        imageCanvas.height = img.height;
        imageCanvas.style.aspectRatio = `${img.width} / ${img.height}`;

        canvasCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
        canvasCtx.drawImage(img, 0, 0);
        applyFilters();
    };
}

imageInput.addEventListener("change", (event) => {
    const newFile = event.target.files[0];
    if (!newFile) return;

    if (image) {
        showModal(() => {
            loadImageFile(newFile);
        });
    } else {
        loadImageFile(newFile);
    }
});

function applyFilters() {
    if (!image) return;
    canvasCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
    canvasCtx.filter = `brightness(${filters.Brightness.value}${filters.Brightness.unit})
                        contrast(${filters.Contrast.value}${filters.Contrast.unit})
                        saturate(${filters.Saturation.value}${filters.Saturation.unit})
                        hue-rotate(${filters.hueRotation.value}${filters.hueRotation.unit})
                        blur(${filters.Blur.value}${filters.Blur.unit})
                        grayscale(${filters.Grayscale.value}${filters.Grayscale.unit})
                        sepia(${filters.Sepia.value}${filters.Sepia.unit})
                        opacity(${filters.Opacity.value}${filters.Opacity.unit})
                        invert(${filters.Invert.value}${filters.Invert.unit})`.trim();

    canvasCtx.drawImage(image, 0, 0);
}

function resetEditor() {
    filters = {
        Brightness: {
            value: 100,
            min: 0,
            max: 200,
            unit: '%'
        },
        Contrast: {
            value: 100,
            min: 0,
            max: 200,
            unit: '%'
        },
        Saturation: {
            value: 100,
            min: 0,
            max: 200,
            unit: '%'
        },
        hueRotation: {
            value: 0,
            min: 0,
            max: 360,
            unit: 'deg'
        },
        Blur: {
            value: 0,
            min: 0,
            max: 20,
            unit: 'px'
        },
        Grayscale: {
            value: 0,
            min: 0,
            max: 100,
            unit: '%'
        },
        Sepia: {
            value: 0,
            min: 0,
            max: 100,
            unit: '%'
        },
        Opacity: {
            value: 100,
            min: 0,
            max: 200,
            unit: '%'
        },
        Invert: {
            value: 0,
            min: 0,
            max: 100,
            unit: '%'
        }
    };
    updateSliderUI();
    applyFilters();
    document.querySelectorAll(".preset-btn").forEach(btn => btn.classList.remove("active"));
}

resetBtn.addEventListener("click", () => {
    if (!image) return;
    showModal(() => {
        resetEditor();
    });
});

function downloadImage() {
    if (!image) return;
    const link = document.createElement("a");
    link.download = "edited-image.png";
    link.href = imageCanvas.toDataURL();
    link.click();
}

dowlandBtn.addEventListener("click", downloadImage);

const presets = {
    Default: {
        Brightness: 100,
        Contrast: 100,
        Saturation: 100,
        hueRotation: 0,
        Blur: 0,
        Grayscale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },
    Vintage: {
        Brightness: 110,
        Contrast: 90,
        Saturation: 80,
        hueRotation: 0,
        Blur: 0,
        Grayscale: 0,
        Sepia: 50,
        Opacity: 100,
        Invert: 0
    },
    Drama: {
        Brightness: 90,
        Contrast: 150,
        Saturation: 130,
        hueRotation: 0,
        Blur: 0,
        Grayscale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },
    "Old School": {
        Brightness: 95,
        Contrast: 120,
        Saturation: 0,
        hueRotation: 0,
        Blur: 0,
        Grayscale: 100,
        Sepia: 30,
        Opacity: 100,
        Invert: 0
    },
    Cyberpunk: {
        Brightness: 110,
        Contrast: 130,
        Saturation: 180,
        hueRotation: 180,
        Blur: 0,
        Grayscale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },
    "Warm Sunset": {
        Brightness: 105,
        Contrast: 110,
        Saturation: 140,
        hueRotation: 20,
        Blur: 0,
        Grayscale: 0,
        Sepia: 20,
        Opacity: 100,
        Invert: 0
    },
    "B&W High Contrast": {
        Brightness: 100,
        Contrast: 180,
        Saturation: 0,
        hueRotation: 0,
        Blur: 0,
        Grayscale: 100,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },
    Inverted: {
        Brightness: 100,
        Contrast: 100,
        Saturation: 100,
        hueRotation: 0,
        Blur: 0,
        Grayscale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 100
    }
};

function applyPreset(presetName, targetBtn) {
    const selectedPreset = presets[presetName];
    if (!selectedPreset) return;

    Object.keys(selectedPreset).forEach(key => {
        if (filters[key]) {
            filters[key].value = selectedPreset[key];
        }
    });

    document.querySelectorAll(".preset-btn").forEach(btn => btn.classList.remove("active"));
    if (targetBtn) targetBtn.classList.add("active");

    updateSliderUI();
    applyFilters();
}

presetsContainer.innerHTML = "";
Object.keys(presets).forEach(preset => {
    const presetBtn = document.createElement("button");
    presetBtn.classList.add("preset-btn", "hover-over");
    presetBtn.textContent = preset;

    presetBtn.addEventListener("click", (e) => {
        applyPreset(preset, e.target);
    });

    presetsContainer.appendChild(presetBtn);
});