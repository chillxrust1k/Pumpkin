/* Pumpkin Sort — визуализатор сортировок на пиксельной тыкве */

/* ===== Маски: 0 — пусто, 1..6 — цвета ===== */

const pumpkinMask = [
    "000000000011110000000000000",
    "000000000011111000000000000",
    "000000000011111100000000000",
    "000000000001111100000000000",
    "000000011111111111110000000",
    "000011111111111111111110000",
    "001111111111111111111111100",
    "011111111111111111111111110",
    "011111111111111111111111110",
    "111111111111111111111111111",
    "111111111111111111111111111",
    "111111111111111111111111111",
    "111111111111111111111111111",
    "111111111111111111111111111",
    "111111111111111111111111111",
    "111111111111111111111111111",
    "111111111111111111111111111",
    "011111111111111111111111110",
    "011111111111111111111111110",
    "001111111111111111111111100",
    "000011111111111111111110000",
    "000000111111111111111000000"
];

const sadMask = [
    "000000000011110000000000000",
    "000000000012221000000000000",
    "000000000013232100000000000",
    "000000000001332100000000000",
    "000000011113333311110000000",
    "000011144441111144441110000",
    "001154444544444445444451100",
    "015544455544454445554445510",
    "015454555544454445555454510",
    "154555555555555555555555451",
    "154555111555555555111555451",
    "164551111155555551111155461",
    "165655555115555511555556561",
    "165655555555555555555556561",
    "165655555151511151555556561",
    "165655511111115111155556561",
    "166565115515555515111565661",
    "016665155555555555551566610",
    "016665655555555555556566610",
    "001166666555555555666661100",
    "000011666666666666666110000",
    "000000111111111111111000000"
];

const colorMask = [
    "000000000011110000000000000",
    "000000000012221000000000000",
    "000000000013232100000000000",
    "000000000001332100000000000",
    "000000011113333311110000000",
    "000011144441111144441110000",
    "001154444544444445444451100",
    "015544455544454445554445510",
    "015454555544454445555454510",
    "154555555555555555555555451",
    "154555111555555555111555451",
    "164551111155555551111155461",
    "165655555115555511555556561",
    "165655555555555555555556561",
    "165655155555555555551556561",
    "165655111515555515511556561",
    "166565551111511111115565661",
    "016665555151115151555566610",
    "016665655555555555556566610",
    "001166666555555555666661100",
    "000011666666666666666110000",
    "000000111111111111111000000"
];


/* ===================================================================
   Состояние
   =================================================================== */
const rows = 22, cols = 27;
const MIN_VAL = 10, MAX_VAL = 60;

let items = [];        // элементы массива в текущем порядке: {v, key, happy, text}
let cells = [];        // <td> видимых ячеек в порядке чтения (позиция i в массиве)
let table;
let busy = false;      // идёт анимация (любой режим)
let paused = false;
let stepOnce = false;
let sorted = false;
let colorByValue = false; // false: цвет по позиции (грустное лицо), true: цвет едет вместе с числом
let mode = 'steps';    // 'steps' | 'boom'
let stats = { cmp: 0, swp: 0, t0: 0 };
let runToken = 0;

const SPEEDS = [
    { label: 'очень медленно', delay: 180, ops: 1 },
    { label: 'медленно',       delay: 60,  ops: 1 },
    { label: 'спокойно',       delay: 16,  ops: 1 },
    { label: 'обычно',         delay: 0,   ops: 4 },
    { label: 'быстро',         delay: 0,   ops: 24 },
    { label: 'очень быстро',   delay: 0,   ops: 120 },
    { label: 'турбо',          delay: 0,   ops: 600 },
    { label: 'мгновенно',      delay: 0,   ops: 4000 }
];

const ALGOS = {
    bubble: {
        name: 'Пузырьком',
        complexity: 'O(n²)',
        about: 'Проходит по массиву и меняет местами соседей, если они стоят неправильно. Большие числа «всплывают» в конец.',
        run: bubbleSort
    },
    insertion: {
        name: 'Вставками',
        complexity: 'O(n²)',
        about: 'Берёт следующий элемент и сдвигает его влево, пока он не встанет на своё место среди уже отсортированных.',
        run: insertionSort
    },
    selection: {
        name: 'Выбором',
        complexity: 'O(n²)',
        about: 'Ищет минимум в неотсортированной части и ставит его в начало. Мало перестановок, но много сравнений.',
        run: selectionSort
    },
    shell: {
        name: 'Шелла',
        complexity: '≈ O(n^1.3)',
        about: 'Сортировка вставками, но сначала с большим шагом, который постепенно уменьшается. Далёкие элементы быстро встают близко к цели.',
        run: shellSort
    },
    quick: {
        name: 'Быстрая',
        complexity: 'O(n log n)',
        about: 'Выбирает опорный элемент, раскладывает меньшие влево, большие вправо, и повторяет для каждой половины.',
        run: quickSort
    },
    merge: {
        name: 'Слиянием',
        complexity: 'O(n log n)',
        about: 'Делит массив пополам до одиночных элементов, а потом сливает отсортированные куски попарно.',
        run: mergeSort
    },
    heap: {
        name: 'Пирамидальная',
        complexity: 'O(n log n)',
        about: 'Строит из массива «кучу», где максимум всегда сверху, и по одному переносит максимум в конец.',
        run: heapSort
    },
    counting: {
        name: 'Подсчётом',
        complexity: 'O(n + k)',
        about: 'Не сравнивает элементы: считает, сколько раз встречается каждое число (их всего 51 вариант), и раскладывает по местам.',
        run: countingSort
    }
};

/* ===================================================================
   Маски
   =================================================================== */
function visibleAt(i, j) { return pumpkinMask[i][j] === '1'; }

function positions() {
    const out = [];
    for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++)
            if (visibleAt(i, j)) out.push([i, j]);
    return out;
}
const POS = positions();
const N = POS.length;

/* ===================================================================
   Старт
   =================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    table = document.createElement('table');
    document.getElementById('table-container').appendChild(table);

    const algoSel = document.getElementById('algo');
    for (const [id, a] of Object.entries(ALGOS)) {
        const o = document.createElement('option');
        o.value = id; o.textContent = a.name;
        algoSel.appendChild(o);
    }
    algoSel.value = 'quick';
    algoSel.addEventListener('change', () => { updateAlgoInfo(); updateStats(); });

    const speed = document.getElementById('speed');
    speed.max = String(SPEEDS.length - 1);
    speed.addEventListener('input', updateSpeedLabel);
    updateSpeedLabel();

    document.querySelectorAll('[name="mode"]').forEach(r =>
        r.addEventListener('change', e => { mode = e.target.value; updateModeUI(); updateStats(); }));

    document.getElementById('generate').addEventListener('click', () => newPumpkin(true));
    document.getElementById('sort').addEventListener('click', onSortClick);
    document.getElementById('step').addEventListener('click', onStepClick);
    document.getElementById('reset').addEventListener('click', explodeAndRemove);

    fitTableCellSize();
    window.addEventListener('resize', () => { fitTableCellSize(); computeFitScale(); }, { passive: true });
    const container = document.getElementById('table-container');
    if ('ResizeObserver' in window) new ResizeObserver(() => computeFitScale()).observe(container);

    setupDepthSlider();
    updateAlgoInfo();
    updateModeUI();
    newPumpkin(true);
});

/* ===================================================================
   Создание и отрисовка
   =================================================================== */
function newPumpkin(animate) {
    if (busy) return;
    runToken++;
    const values = Array.from({ length: N }, () => MIN_VAL + Math.floor(Math.random() * (MAX_VAL - MIN_VAL + 1)));
    items = values.map((v, id) => ({ v, id, key: v * 10000 + id }));
    // какое место займёт каждый элемент после сортировки -> цвет весёлого лица на этом месте
    const order = items.slice().sort((a, b) => a.key - b.key);
    order.forEach((it, rank) => {
        const [i, j] = POS[rank];
        it.happy = colorMask[i][j];
    });
    sorted = false;
    colorByValue = false;
    resetStats();
    drawTable();
    computeFitScale();
    if (animate) playIntroGrow(900);
    setStatus('Тыква грустит: числа перемешаны. Выбери алгоритм и нажми «Сортировать».');
    updateButtons();
}

function drawTable() {
    table.innerHTML = '';
    table.classList.remove('sorted-finish', 'boom', 'intro-grow');
    cells = [];
    const cRow = (rows - 1) / 2, cCol = (cols - 1) / 2;
    for (let i = 0; i < rows; i++) {
        const tr = document.createElement('tr');
        for (let j = 0; j < cols; j++) {
            const td = document.createElement('td');
            if (visibleAt(i, j)) {
                td.className = 'pumpkin-cell';
                td.dataset.row = i;
                td.dataset.col = j;
                td.dataset.dist = Math.hypot(i - cRow, j - cCol).toFixed(4);
                td.dataset.side = j < cCol ? -1 : (j > cCol ? 1 : (Math.random() < .5 ? -1 : 1));
                cells.push(td);
            } else {
                td.className = 'empty';
            }
            tr.appendChild(td);
        }
        table.appendChild(tr);
    }
    for (let k = 0; k < N; k++) paintCell(k);
}

function paintCell(k) {
    const td = cells[k], it = items[k];
    if (!td || !it) return;
    td.textContent = it.v;
    let code;
    if (colorByValue) code = it.happy;
    else {
        const [i, j] = POS[k];
        code = (sorted ? colorMask : sadMask)[i][j];
    }
    td.style.background = getBgColor(code);
    td.style.color = getTextColor(code);
}

function repaintAll() { for (let k = 0; k < N; k++) paintCell(k); }

function getBgColor(code) {
    switch (code) {
        case '1': return '#111111';
        case '2': return '#8BC34A';
        case '3': return '#2E7D32';
        case '4': return '#FFB74D';
        case '5': return '#FF9800';
        case '6': return '#E65100';
        default: return '#000000';
    }
}
function getTextColor(code) {
    switch (code) {
        case '1': return '#BDBDBD';
        case '2': return '#1F5F23';
        case '3': return '#CFEAD2';
        case '4': return '#8C4E00';
        case '5': return '#6B3D00';
        case '6': return '#FFD08A';
        default: return '#CFCFCF';
    }
}

/* ===================================================================
   Алгоритмы: генераторы операций
   op = ['cmp', i, j] | ['swap', i, j] | ['set', i, item] | ['mark', i]
   =================================================================== */
function less(a, b) { return a.key < b.key; }

function* bubbleSort(a) {
    const n = a.length;
    for (let end = n - 1; end > 0; end--) {
        let swapped = false;
        for (let i = 0; i < end; i++) {
            yield ['cmp', i, i + 1];
            if (less(a[i + 1], a[i])) { yield ['swap', i, i + 1]; swapped = true; }
        }
        if (!swapped) break;
    }
}

function* insertionSort(a) {
    for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j > 0) {
            yield ['cmp', j - 1, j];
            if (!less(a[j], a[j - 1])) break;
            yield ['swap', j - 1, j];
            j--;
        }
    }
}

function* selectionSort(a) {
    const n = a.length;
    for (let i = 0; i < n - 1; i++) {
        let m = i;
        for (let j = i + 1; j < n; j++) {
            yield ['cmp', m, j];
            if (less(a[j], a[m])) m = j;
        }
        if (m !== i) yield ['swap', i, m];
    }
}

function* shellSort(a) {
    const n = a.length;
    const gaps = [];
    for (let h = 1; h < n; h = h * 3 + 1) gaps.unshift(h);
    for (const g of gaps) {
        for (let i = g; i < n; i++) {
            let j = i;
            while (j >= g) {
                yield ['cmp', j - g, j];
                if (!less(a[j], a[j - g])) break;
                yield ['swap', j - g, j];
                j -= g;
            }
        }
    }
}

function* quickSort(a) {
    const stack = [[0, a.length - 1]];
    while (stack.length) {
        const [lo, hi] = stack.pop();
        if (lo >= hi) continue;
        // опорный — медиана из трёх, ставим в конец
        const mid = (lo + hi) >> 1;
        yield ['cmp', lo, mid];
        if (less(a[mid], a[lo])) yield ['swap', lo, mid];
        yield ['cmp', lo, hi];
        if (less(a[hi], a[lo])) yield ['swap', lo, hi];
        yield ['cmp', mid, hi];
        if (less(a[mid], a[hi])) yield ['swap', mid, hi];
        const pivot = a[hi];
        let p = lo;
        for (let i = lo; i < hi; i++) {
            yield ['cmp', i, hi];
            if (less(a[i], pivot)) {
                if (i !== p) yield ['swap', i, p];
                p++;
            }
        }
        if (p !== hi) yield ['swap', p, hi];
        stack.push([p + 1, hi], [lo, p - 1]);
    }
}

function* mergeSort(a) {
    const n = a.length;
    for (let w = 1; w < n; w *= 2) {
        for (let lo = 0; lo < n - w; lo += 2 * w) {
            const mid = lo + w, hi = Math.min(lo + 2 * w, n);
            const left = a.slice(lo, mid), right = a.slice(mid, hi);
            let i = 0, j = 0, k = lo;
            while (i < left.length && j < right.length) {
                yield ['cmp', lo + i, mid + j];
                if (!less(right[j], left[i])) yield ['set', k++, left[i++]];
                else yield ['set', k++, right[j++]];
            }
            while (i < left.length) yield ['set', k++, left[i++]];
            while (j < right.length) yield ['set', k++, right[j++]];
        }
    }
}

function* heapSort(a) {
    const n = a.length;
    function* sift(start, end) {
        let root = start;
        while (2 * root + 1 < end) {
            let child = 2 * root + 1;
            if (child + 1 < end) {
                yield ['cmp', child, child + 1];
                if (less(a[child], a[child + 1])) child++;
            }
            yield ['cmp', root, child];
            if (less(a[root], a[child])) { yield ['swap', root, child]; root = child; }
            else return;
        }
    }
    for (let s = (n >> 1) - 1; s >= 0; s--) yield* sift(s, n);
    for (let end = n - 1; end > 0; end--) {
        yield ['swap', 0, end];
        yield* sift(0, end);
    }
}

function* countingSort(a) {
    const K = MAX_VAL - MIN_VAL + 1;
    const count = new Array(K).fill(0);
    for (let i = 0; i < a.length; i++) { yield ['mark', i]; count[a[i].v - MIN_VAL]++; }
    for (let i = 1; i < K; i++) count[i] += count[i - 1];
    const src = a.slice();
    const out = new Array(a.length);
    for (let i = src.length - 1; i >= 0; i--) out[--count[src[i].v - MIN_VAL]] = src[i];
    for (let k = 0; k < out.length; k++) yield ['set', k, out[k]];
}

/* ===================================================================
   Исполнение по шагам
   =================================================================== */
let lastMarked = [];
function highlight(kind, idx) {
    for (const k of lastMarked) cells[k]?.classList.remove('hl-cmp', 'hl-swp');
    lastMarked = idx;
    for (const k of idx) cells[k]?.classList.add(kind === 'cmp' || kind === 'mark' ? 'hl-cmp' : 'hl-swp');
}

function applyOp(op) {
    const [t, i, j] = op;
    if (t === 'cmp') { stats.cmp++; }
    else if (t === 'mark') { stats.cmp++; }
    else if (t === 'swap') {
        const tmp = items[i]; items[i] = items[j]; items[j] = tmp;
        stats.swp++;
        paintCell(i); paintCell(j);
    } else if (t === 'set') {
        items[i] = j; stats.swp++;
        paintCell(i);
    }
}

async function runSteps() {
    const algoId = document.getElementById('algo').value;
    const algo = ALGOS[algoId];
    const token = ++runToken;
    busy = true; paused = false; stepOnce = false;
    resetStats();
    stats.t0 = performance.now();
    updateButtons();

    // грустное лицо «рассыпается»: цвет теперь едет вместе с числом
    colorByValue = true;
    table.classList.add('dissolve');
    repaintAll();
    await sleep(350);
    table.classList.remove('dissolve');
    setStatus(`${algo.name}: сортировка идёт… Следи, как из шума собирается весёлое лицо.`);

    // алгоритм работает на копии ссылок, а мы проигрываем операции на items
    const shadow = items.slice();
    const gen = algo.run(shadow);
    let done = false;
    // для 'set' генератор отдаёт элемент из shadow — тот же объект, что и в items
    const applyToShadow = (op) => {
        if (op[0] === 'swap') { const t = shadow[op[1]]; shadow[op[1]] = shadow[op[2]]; shadow[op[2]] = t; }
        else if (op[0] === 'set') shadow[op[1]] = op[2];
    };

    while (!done) {
        if (token !== runToken) return;
        if (paused && !stepOnce) { await sleep(60); continue; }
        const sp = SPEEDS[+document.getElementById('speed').value];
        const budget = stepOnce ? 1 : sp.ops;
        let last = null;
        for (let n = 0; n < budget; n++) {
            const r = gen.next();
            if (r.done) { done = true; break; }
            const op = r.value;
            applyToShadow(op);
            applyOp(op);
            last = op;
            if (stepOnce && op[0] === 'cmp') break;
        }
        if (last) {
            const idx = last[0] === 'set' || last[0] === 'mark' ? [last[1]] : [last[1], last[2]];
            highlight(last[0], idx);
        }
        stepOnce = false;
        updateStats();
        if (sp.delay && !paused) await sleep(sp.delay);
        else await nextFrame();
    }

    highlight('cmp', []);
    updateStats();
    sorted = true;
    busy = false;
    paused = false;
    updateButtons();
    setStatus(`Готово! ${algo.name}: ${fmt(stats.cmp)} сравнений, ${fmt(stats.swp)} ${algoId === 'merge' || algoId === 'counting' ? 'записей' : 'перестановок'}. Тыква улыбается.`);
    finishEffect();
}

function onSortClick() {
    if (mode === 'boom') { explosionSort(); return; }
    if (sorted) { newPumpkin(false); }
    if (busy) {
        paused = !paused;
        updateButtons();
        return;
    }
    runSteps();
}

function onStepClick() {
    if (mode === 'boom') return;
    if (sorted) newPumpkin(false);
    if (!busy) {
        runSteps();
        paused = true;
        stepOnce = true;
    } else {
        paused = true;
        stepOnce = true;
    }
    updateButtons();
}

/* ===================================================================
   Режим «Взрыв» (оригинальная анимация)
   =================================================================== */
async function fxCountdown321() {
    const fx = document.getElementById('fx-layer');
    if (!fx) return;
    const show = (t) => new Promise(res => {
        const span = document.createElement('span');
        span.className = 'fx-count';
        span.textContent = t;
        fx.appendChild(span);
        setTimeout(() => { span.remove(); res(); }, 700);
    });
    await show('3'); await show('2'); await show('1');
}

async function explosionSort() {
    if (!cells.length || busy) return;
    if (sorted) newPumpkin(false);
    busy = true;
    resetStats();
    updateButtons();
    setStatus('3… 2… 1…');
    try {
        await fxCountdown321();
        const rect = table.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxPushBase = Math.min(rect.width, rect.height) * 0.42;

        table.classList.add('boom');
        let maxAnim = 0;
        for (const td of cells) {
            const r = td.getBoundingClientRect();
            const x = r.left + r.width / 2 - cx;
            const y = r.top + r.height / 2 - cy;
            const d = Math.hypot(x, y) || 1;
            const dx = x / d, dy = y / d;
            const jit = (Math.random() * 2 - 1) * 0.35;
            const cs = Math.cos(jit), sn = Math.sin(jit);
            const jx = dx * cs - dy * sn, jy = dx * sn + dy * cs;
            const push = (0.7 + Math.random() * 0.9) * maxPushBase;
            const rot = (Math.random() * 2 - 1) * 60;
            const dur = 420 + Math.random() * 420;
            const delay = Math.random() * 60;
            maxAnim = Math.max(maxAnim, dur + delay);
            td.style.transition = `transform ${dur}ms cubic-bezier(.2,.8,.2,1) ${delay}ms, opacity ${dur}ms ease ${delay}ms`;
            td.style.transform = `translate(${(jx * push).toFixed(1)}px, ${(jy * push).toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
            td.style.opacity = (0.85 + Math.random() * 0.15).toFixed(2);
        }
        await sleep(maxAnim + 20);

        // в полёте раскладываем числа подсчётом и меняем палитру на весёлую
        const gen = countingSort(items.slice());
        for (let r = gen.next(); !r.done; r = gen.next()) {
            const op = r.value;
            if (op[0] === 'set') { items[op[1]] = op[2]; stats.swp++; } else stats.cmp++;
        }
        sorted = true;
        colorByValue = false;
        repaintAll();

        maxAnim = 0;
        for (const td of cells) {
            const dur = 360 + Math.random() * 260;
            maxAnim = Math.max(maxAnim, dur);
            td.style.transition = `transform ${dur}ms cubic-bezier(.16,.84,.24,1.02), opacity ${dur}ms ease`;
            td.style.transform = 'translate(0,0) rotate(0deg)';
            td.style.opacity = '';
        }
        await sleep(maxAnim + 20);
        for (const td of cells) { td.style.transition = ''; td.style.transform = ''; }
        table.classList.remove('boom');
        updateStats();
        setStatus('Бум! Числа отсортированы подсчётом прямо в полёте.');
        finishEffect();
    } finally {
        busy = false;
        updateButtons();
    }
}

/* Сброс: тыква рассыпается и падает, потом появляется новая */
async function explodeAndRemove() {
    if (busy) {               // остановить текущую сортировку
        runToken++;
        busy = false;
        paused = false;
    }
    if (!cells.length) { newPumpkin(true); return; }
    busy = true;
    updateButtons();
    setStatus('Тыква разваливается…');
    try {
        table.classList.add('boom');
        const rect = table.getBoundingClientRect();
        const base = Math.min(rect.width, rect.height);
        const FLOOR_DROP = base * 0.46, PUSH_X = base * 0.50, APEX_UP = base * 0.24;
        const runs = [];
        for (const td of cells) {
            td.style.transition = '';
            td.style.transform = '';
            td.style.opacity = '1';
            const side = parseInt(td.dataset.side, 10) || 1;
            const xEnd = side * (PUSH_X * (0.88 + Math.random() * 0.24));
            const yEnd = FLOOR_DROP;
            const apexY = -APEX_UP * (0.85 + Math.random() * 0.35);
            const dur = 520 + Math.random() * 360;
            const delay = Math.random() * 110;
            const rZ1 = side * (6 + Math.random() * 10);
            const rZ2 = side * (18 + Math.random() * 26);
            const rX2 = 68 + Math.random() * 12;
            const flight = td.animate([
                { transform: 'translate3d(0,0,0) rotate(0deg) rotateX(0deg)', opacity: 1 },
                { transform: `translate3d(${(xEnd * .5).toFixed(1)}px, ${apexY.toFixed(1)}px, 0) rotate(${rZ1.toFixed(1)}deg) rotateX(8deg)`, opacity: 1, offset: .5 },
                { transform: `translate3d(${xEnd.toFixed(1)}px, ${yEnd.toFixed(1)}px, 0) rotate(${rZ2.toFixed(1)}deg) rotateX(${rX2.toFixed(1)}deg)`, opacity: 1 }
            ], { duration: dur, delay, easing: 'linear', fill: 'forwards' });
            const fade = 520 + Math.random() * 380;
            runs.push(flight.finished.then(() => {
                td.animate([
                    { transform: `translate3d(${xEnd.toFixed(1)}px, ${yEnd.toFixed(1)}px, 0) rotate(${rZ2.toFixed(1)}deg) rotateX(${rX2.toFixed(1)}deg)`, opacity: 1 },
                    { transform: `translate3d(${xEnd.toFixed(1)}px, ${(yEnd + 10).toFixed(1)}px, 0) rotate(${rZ2.toFixed(1)}deg) rotateX(88deg)`, opacity: 0 }
                ], { duration: fade, easing: 'ease-out', fill: 'forwards' });
                return sleep(fade);
            }));
        }
        await Promise.all(runs);
    } finally {
        busy = false;
        table.innerHTML = '';
        cells = [];
        await sleep(250);
        newPumpkin(true);
    }
}

/* ===================================================================
   Эффекты
   =================================================================== */
function playIntroGrow(durationMs = 600) {
    if (!table) return;
    table.classList.remove('intro-grow');
    void table.offsetWidth;
    table.style.setProperty('--grow-duration', `${durationMs}ms`);
    table.classList.add('intro-grow');
    table.addEventListener('animationend', function handler() {
        table.classList.remove('intro-grow');
        table.removeEventListener('animationend', handler);
    });
}

function finishEffect() {
    let maxDist = 1;
    for (const td of cells) maxDist = Math.max(maxDist, parseFloat(td.dataset.dist || '0'));
    for (const td of cells) {
        td.classList.remove('ripple', 'ripple2', 'min');
        const d = parseFloat(td.dataset.dist || '0');
        const delay = Math.round(d * 52);
        td.style.setProperty('--rip-delay', `${delay}ms`);
        td.style.setProperty('--rip-delay-2', `${delay + 160}ms`);
        void td.offsetWidth;
        td.classList.add('ripple', 'ripple2');
    }
    const minVal = items[0]?.v;
    cells.forEach((td, k) => { if (items[k].v === minVal) td.classList.add('min'); });
    table.classList.add('sorted-finish');
}

/* ===================================================================
   UI
   =================================================================== */
function updateButtons() {
    const sortBtn = document.getElementById('sort');
    const stepBtn = document.getElementById('step');
    const gen = document.getElementById('generate');
    const algo = document.getElementById('algo');
    const running = busy && mode === 'steps';
    sortBtn.textContent = mode === 'boom' ? 'Взорвать и собрать'
        : running ? (paused ? 'Продолжить' : 'Пауза')
        : 'Сортировать';
    sortBtn.disabled = busy && mode === 'boom';
    stepBtn.disabled = mode === 'boom' || (busy && !running);
    gen.disabled = busy;
    algo.disabled = busy || mode === 'boom';
    document.querySelectorAll('[name="mode"]').forEach(r => r.disabled = busy);
}

function updateModeUI() {
    document.body.dataset.mode = mode;
    updateAlgoInfo();
    updateButtons();
}

function updateAlgoInfo() {
    const a = mode === 'boom' ? ALGOS.counting : ALGOS[document.getElementById('algo').value];
    document.getElementById('algo-name').textContent = a.name;
    document.getElementById('algo-complexity').textContent = a.complexity;
    document.getElementById('algo-about').textContent = mode === 'boom'
        ? 'Тыква взрывается, числа сортируются подсчётом, пока ячейки летают, и тыква собирается обратно уже весёлой.'
        : a.about;
}

function updateSpeedLabel() {
    const s = SPEEDS[+document.getElementById('speed').value];
    document.getElementById('speed-readout').textContent = s.label;
}

function resetStats() { stats = { cmp: 0, swp: 0, t0: performance.now() }; updateStats(); }
function updateStats() {
    const algoId = mode === 'boom' ? 'counting' : document.getElementById('algo').value;
    document.getElementById('stat-swp-label').textContent = (algoId === 'merge' || algoId === 'counting') ? 'записей' : 'перестановок';
    document.getElementById('stat-n').textContent = N;
    document.getElementById('stat-cmp').textContent = fmt(stats.cmp);
    document.getElementById('stat-swp').textContent = fmt(stats.swp);
}
function setStatus(t) { document.getElementById('status').textContent = t; }
function fmt(n) { return n.toLocaleString('ru-RU'); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function nextFrame() { return new Promise(r => requestAnimationFrame(() => r())); }

/* ===================================================================
   Размеры и глубина
   =================================================================== */
function fitTableCellSize() {
    const stacked = getComputedStyle(document.documentElement).getPropertyValue('--layout-stacked').trim() === '1';
    const root = getComputedStyle(document.documentElement);
    const sidebarW = parseFloat(root.getPropertyValue('--sidebar-w')) || 300;
    const pad = 16, gap = 2;
    const availW = Math.max(240, window.innerWidth - (stacked ? 0 : sidebarW) - pad * 2);
    const availH = Math.max(200, (stacked ? window.innerHeight * 0.62 : window.innerHeight) - pad * 2 - 60);
    const cellByW = (availW - (cols - 1) * gap * 2) / cols;
    const cellByH = (availH - (rows - 1) * gap * 2) / rows;
    const cell = Math.floor(Math.min(cellByW, cellByH, 34));
    document.documentElement.style.setProperty('--cell', `${Math.max(cell, 9)}px`);
    requestAnimationFrame(computeFitScale);
}

function computeFitScale() {
    if (!table) return;
    const container = document.getElementById('table-container');
    const tw = table.offsetWidth, th = table.offsetHeight;
    if (!tw || !th) return;
    const rect = container.getBoundingClientRect();
    const scale = Math.min(1, (rect.width - 8) / tw, (rect.height - 8) / th);
    document.documentElement.style.setProperty('--fit-scale', String(Math.max(0.3, scale)));
}

function setupDepthSlider() {
    const range = document.getElementById('depth-range');
    const out = document.getElementById('depth-readout');
    if (!range) return;
    const apply = (val) => {
        const n = parseInt(val, 10) || 0;
        document.documentElement.style.setProperty('--depth', n + 'px');
        out.textContent = n + ' px';
    };
    apply(range.value);
    range.addEventListener('input', e => apply(e.target.value));
}
