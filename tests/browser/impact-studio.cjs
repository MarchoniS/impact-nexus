const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const { chromium } = require(
    process.env.STUDIO_PLAYWRIGHT_MODULE || 'playwright-core',
);
const base = process.env.STUDIO_BASE_URL || 'http://127.0.0.1:8000';
const captures = process.env.STUDIO_SCREENSHOTS;
const axePath = process.env.STUDIO_AXE_PATH;
const errors = [];
const timings = {};
const observations = {};
const syntheticId = randomUUID().slice(0, 8);

async function capture(page, name, options = {}) {
    if (captures) {
        fs.mkdirSync(captures, { recursive: true });
        await page.screenshot({
            path: path.join(captures, name + '.png'),
            animations: 'disabled',
            ...options,
        });
    }
}

async function actAndMeasure(page, label, action, visible) {
    const start = performance.now();
    await action();
    await visible.waitFor();
    await page.evaluate(
        () =>
            new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
    );
    timings[label] = Math.round(performance.now() - start);
}

async function createSchool(page) {
    const password = randomUUID();
    await page.goto(base + '/register', { waitUntil: 'domcontentloaded' });
    await page.locator('input[name=name]').fill('Synthetic reviewer');
    await page
        .locator('input[name=email]')
        .fill('studio-' + syntheticId + '@example.test');
    await page.locator('input[name=password]').fill(password);
    await page.locator('input[name=password_confirmation]').fill(password);
    await page
        .getByRole('button', { name: 'Create account', exact: true })
        .click();
    await page.waitForURL('**/dashboard');
    await page.goto(base + '/organizations');
    await page
        .getByRole('textbox', { name: 'Name', exact: true })
        .fill('Northbridge Learning Academy');
    await page
        .getByRole('textbox', { name: 'Slug' })
        .fill('studio-' + syntheticId);
    await page
        .getByRole('button', { name: 'Create organisation', exact: true })
        .click();
    await page
        .getByRole('link', { name: 'Open Nexus Graph', exact: true })
        .click();
    await page.getByRole('button', { name: 'Load synthetic school' }).click();
    await page.getByText('41 entities · 41 directed relationships').waitFor();
    return page.url();
}

async function contrast(page, surface = 'studio') {
    return page.evaluate((surface) => {
        const ctx = document
            .createElement('canvas')
            .getContext('2d', { willReadFrequently: true });
        function luminance(color, backdrop) {
            ctx.clearRect(0, 0, 1, 1);
            if (backdrop) {
                ctx.fillStyle = backdrop;
                ctx.fillRect(0, 0, 1, 1);
            }
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            const rgb = [...ctx.getImageData(0, 0, 1, 1).data]
                .slice(0, 3)
                .map((component) => {
                    const value = component / 255;
                    return value <= 0.04045
                        ? value / 12.92
                        : ((value + 0.055) / 1.055) ** 2.4;
                });
            return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
        }
        function ratio(first, second, backdrop) {
            const a = luminance(first);
            const b = luminance(second, backdrop);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        }
        if (surface === 'graph-attribution') {
            const map = document.querySelector('.nexus-graph-map');
            const link = map.querySelector('.react-flow__attribution a');
            return ratio(
                getComputedStyle(link).color,
                getComputedStyle(link.parentElement).backgroundColor,
                getComputedStyle(map).backgroundColor,
            );
        }
        if (surface === 'comparison') {
            const heading = document.querySelector('#outcomes-heading');
            const panel = getComputedStyle(heading.closest('section'));
            const header = getComputedStyle(heading.parentElement.querySelector('thead'));
            const table = getComputedStyle(heading.parentElement.querySelector('table'));
            return {
                heading: ratio(getComputedStyle(heading).color, panel.backgroundColor),
                columnHeader: ratio(header.color, header.backgroundColor),
                tableBody: ratio(table.color, panel.backgroundColor),
            };
        }
        const select = getComputedStyle(
            document.querySelector('#studio-snapshot'),
        );
        const panel = getComputedStyle(
            document.querySelector('#simulation-graph'),
        );
        const node = getComputedStyle(document.querySelector('.studio-node'));
        const map = getComputedStyle(
            document.querySelector('.nexus-graph-map'),
        );
        const edge = getComputedStyle(
            document.querySelector('.react-flow__edge-path'),
        );
        const chart = getComputedStyle(
            document.querySelector('#impact-intelligence .bg-primary'),
        );
        const muted = getComputedStyle(
            document.querySelector('#simulation-graph p'),
        );
        const focus = getComputedStyle(
            document.querySelector('#studio-snapshot'),
        )
            .getPropertyValue('--ring')
            .trim();
        return {
            panelText: ratio(panel.color, panel.backgroundColor),
            subduedText: ratio(muted.color, panel.backgroundColor),
            inputText: ratio(select.color, select.backgroundColor),
            inputBorder: ratio(select.borderTopColor, panel.backgroundColor),
            graphNodeText: ratio(node.color, node.backgroundColor),
            graphNodeBorder: ratio(node.borderTopColor, map.backgroundColor),
            graphEdge: ratio(edge.stroke, map.backgroundColor),
            chart: ratio(chart.backgroundColor, panel.backgroundColor),
            focus: ratio(focus, panel.backgroundColor),
        };
    }, surface);
}

async function verifyGraphAccessibility(page) {
    const map = page.locator('.nexus-graph-map');
    const attribution = map.getByRole('link', { name: 'React Flow attribution' });
    await attribution.waitFor();
    const ratio = await contrast(page, 'graph-attribution');
    assert.ok(ratio >= 4.5, `Graph attribution contrast: ${ratio.toFixed(2)}:1`);

    const group = page.getByRole('group', { name: 'Directed dependency map' });
    assert.equal(await group.count(), 1, 'The graph is exposed as a named group');
    const accessibility = await page.context().newCDPSession(page);
    try {
        const { nodes } = await accessibility.send('Accessibility.getFullAXTree');
        for (const [role, name] of [
            ['group', 'Directed dependency map'],
            ['button', 'Zoom In'],
            ['link', 'React Flow attribution'],
        ]) {
            assert.ok(nodes.some((node) => !node.ignored &&
                node.role?.value === role && node.name?.value === name),
            `Edge exposes ${role} ${name} to assistive technology`);
        }
    } finally {
        await accessibility.detach();
    }
    await page.keyboard.press('Tab');
    await attribution.focus();
    assert.equal(await attribution.evaluate((link) => {
        const style = getComputedStyle(link);
        return link.matches(':focus-visible') && style.outlineStyle === 'solid' &&
            Number.parseFloat(style.outlineWidth) >= 2;
    }), true, 'The attribution link has a visible keyboard focus outline');
    return Number(ratio.toFixed(2));
}

async function verifyDecisionComparison(page, teacherUrl) {
    await page.goto(teacherUrl);
    await page.getByRole('link', { name: 'Compare decisions' }).click();
    await page.getByRole('heading', { name: 'Decision comparison', exact: true }).waitFor();
    assert.match(await page.getByRole('button', { name: 'Switch organisation' }).innerText(), /Northbridge Learning Academy/);
    const recovery = page.getByRole('region', { name: 'Nexus Recovery' });
    const recoveryTable = recovery.getByRole('region', { name: 'Baseline, scenario and recoveries' });
    await recovery.getByLabel('Catalogue action').selectOption({ label: 'Reserve Birch for Science' });
    await recovery.getByRole('button', { name: 'Evaluate recovery' }).press('Enter');
    await recovery.getByText('Reserve Birch for Science · feasible', { exact: true }).waitFor();
    await recovery.getByLabel('Catalogue action').selectOption({ label: 'Activate Spruce' });
    await recovery.getByRole('button', { name: 'Evaluate recovery' }).press('Enter');
    await recovery.getByText('Activate Spruce · feasible', { exact: true }).waitFor();
    const recovered = await recoveryTable.getByRole('row').filter({ hasText: 'Uncovered' }).getByRole('cell').allTextContents();
    assert.deepEqual(recovered, ['0', '3', '0', '3']);
    const cost = await recoveryTable.getByRole('row').filter({ hasText: 'Incremental recovery cost' }).getByRole('cell').allTextContents();
    assert.ok(cost[2].includes('150.00') && cost[3].includes('20.00'));
    await recovery.getByLabel('Decision priority').selectOption('coverage');
    await recovery.getByText('Leads on this measure · Activate Spruce').waitFor();
    const reserve = recovery.locator('details').filter({ hasText: 'Reserve Birch for Science · feasible' });
    await reserve.locator('summary').click();
    await reserve.getByText(/Mathematics.*uncovered 2 → 3/).waitFor();
    await reserve.getByText(/Science.*uncovered 1 → 0/).waitFor();
    await reserve.getByText('Gross recovery 1 · Displaced shortage 1 · Net recovery 0 periods per week').waitFor();
    const standby = recovery.locator('details').filter({ hasText: 'Activate Spruce · feasible' });
    await standby.locator('summary').click();
    await standby.getByText('Gross recovery 3 · Displaced shortage 0 · Net recovery 3 periods per week').waitFor();
    await capture(page, 'decision-recovery');
    await recovery.getByLabel('Budget (optional, minor units)').fill('14999');
    await recovery.getByLabel('Option name (optional)').fill('Below standby budget');
    await recovery.getByRole('button', { name: 'Evaluate recovery' }).click();
    await recovery.getByText('Below standby budget · infeasible', { exact: true }).click();
    await recovery.getByText('The catalogue price exceeds the budget.').waitFor();

    const saved = page.getByRole('region', { name: 'Saved scenarios' });
    await saved.getByText(/^Teacher shortage ·/).locator('../..').getByRole('link', { name: 'Duplicate scenario' }).click();
    const builder = page.getByRole('region', { name: 'Scenario Builder' });
    assert.equal(await builder.getByLabel('Scenario name').inputValue(), 'Copy of Teacher shortage');
    await builder.getByLabel('Scenario name').fill('Alternative teacher decision');
    await builder.getByLabel('Event 1 entity', { exact: true }).selectOption({ label: 'Birch' });
    await builder.getByRole('button', { name: 'Run simulation', exact: true }).click();
    await builder.getByRole('button', { name: 'Duplicate scenario' }).waitFor();
    await page.goto(teacherUrl);
    await page.getByRole('link', { name: 'Compare decisions' }).click();
    await recovery.getByText('Reserve Birch for Science · feasible', { exact: true }).waitFor();
    await recovery.getByText('Activate Spruce · feasible', { exact: true }).waitFor();
    await saved.getByRole('checkbox', { name: /^Alternative teacher decision/ }).check();
    await saved.getByRole('checkbox', { name: /^Primary server failure/ }).first().check();
    await saved.getByRole('button', { name: 'Compare selected runs' }).click();
    const outcomes = page.getByRole('region', { name: 'Common baseline and outcomes' });
    await outcomes.getByRole('columnheader', { name: 'Alternative teacher decision' }).waitFor();
    await saved.getByText('Different comparison basis', { exact: true }).waitFor();
    assert.equal(await outcomes.getByRole('columnheader', { name: 'Primary server failure' }).count(), 0);
    await outcomes.getByRole('rowheader', { name: 'Direct impacts', exact: true }).waitFor();
    const lightContrast = await contrast(page, 'comparison');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForFunction(() => document.documentElement.classList.contains('dark'));
    const darkContrast = await contrast(page, 'comparison');
    for (const ratio of [...Object.values(lightContrast), ...Object.values(darkContrast)]) {
        assert.ok(ratio >= 4.5, `Decision comparison text contrast: ${ratio}`);
    }
    await outcomes.getByRole('heading', { name: 'Common baseline and outcomes' }).scrollIntoViewIfNeeded();
    await capture(page, 'decision-comparison');
    const evidence = page.getByRole('region', { name: 'Impact evidence' });
    await evidence.getByText(/^Teacher shortage · 1 direct/).press('Enter');
    await evidence.getByRole('button', { name: 'Mathematics · degraded', exact: true }).press('Enter');
    await evidence.getByRole('button', { name: 'Highlight causal path 1' }).waitFor();
    await capture(page, 'decision-evidence');
    await page.setViewportSize({ width: 390, height: 844 });
    observations.graphAccessibility.mobileDecisionDark = await verifyGraphAccessibility(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
    observations.graphAccessibility.mobileDecisionLight = await verifyGraphAccessibility(page);
    if (axePath) {
        await page.addScriptTag({ path: axePath });
        const scan = await page.evaluate(async () => {
            const { testEngine, violations, incomplete } = await window.axe.run(document, {
                runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            });
            return {
                version: testEngine.version,
                violations: violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
                ariaReview: incomplete.find(({ id }) => id === 'aria-prohibited-attr')?.nodes.map(({ target }) => target) ?? [],
                contrastReviewCount: incomplete.find(({ id }) => id === 'color-contrast')?.nodes.length ?? 0,
            };
        });
        assert.ok(!scan.violations.some(({ id }) => id === 'color-contrast'), JSON.stringify(scan.violations));
        assert.ok(!scan.ariaReview.some((target) => target.includes('.nexus-graph-map')));
        observations.graphAccessibility.mobileAxe = scan;
    }
    if (captures) {
        await page.locator('.nexus-graph-map').screenshot({
            path: path.join(captures, 'mobile-evidence-graph.png'),
            animations: 'disabled',
        });
    }
    assert.equal(await outcomes.evaluate((section) => {
        const wrapper = section.querySelector('table').parentElement;
        wrapper.scrollLeft = wrapper.scrollWidth;
        return section.getBoundingClientRect().right <= window.innerWidth &&
            wrapper.getBoundingClientRect().right <= window.innerWidth &&
            wrapper.querySelector('thead th:last-child').getBoundingClientRect().right <= window.innerWidth;
    }), true);
    await outcomes.getByRole('heading', { name: 'Common baseline and outcomes' }).scrollIntoViewIfNeeded();
    await capture(page, 'decision-mobile');
    await saved.getByRole('button', { name: 'Reset selection' }).click();
    await outcomes.waitFor({ state: 'hidden' });
    await page.setViewportSize({ width: 1680, height: 1050 });
    return { recoveries: [3, 0], costMinor: [2000, 15000], confirmedBudgetFailure: true,
        incompatibleRunExcluded: true, contrast: { light: lightContrast, dark: darkContrast } };
}

(async () => {
    const browser = await chromium.launch({
        ...(process.env.STUDIO_BROWSER_PATH
            ? { executablePath: process.env.STUDIO_BROWSER_PATH }
            : {}),
        headless: true,
    });
    try {
        const page = await browser.newPage({
            viewport: { width: 1680, height: 1050 },
            colorScheme: 'dark',
            reducedMotion: 'reduce',
        });
        page.on('pageerror', (error) => errors.push(error.message));
        page.setDefaultTimeout(20000);
        const graphUrl = await createSchool(page);
        observations.graphAccessibility = { nexusGraphDark: await verifyGraphAccessibility(page) };
        const map = page.getByRole('group', { name: 'Directed dependency map' });
        const viewport = map.locator('.react-flow__viewport');
        const transform = await viewport.evaluate((element) => element.style.transform);
        await map.getByRole('button', { name: /zoom in/i }).press('Enter');
        await page.waitForFunction((previous) =>
            document.querySelector('.react-flow__viewport').style.transform !== previous, transform);
        await page.getByRole('button', { name: 'Structured list', exact: true }).press('Enter');
        await page.getByRole('button', { name: 'Alder', exact: true }).waitFor();
        observations.graphAccessibility.keyboardZoomAndStructuredList = true;
        await actAndMeasure(
            page,
            'initial_graph_ms',
            () =>
                page.getByRole('link', { name: 'Open Impact Studio' }).click(),
            page.locator('.studio-node').last(),
        );
        const studioUrl = page.url();
        const builder = page.getByRole('region', { name: 'Scenario Builder' });
        const graph = page.getByRole('region', { name: 'Simulation Graph' });
        const intelligence = page.getByRole('complementary', {
            name: 'Impact Intelligence',
        });
        const inspector = page.getByRole('region', {
            name: 'Causal path inspector',
        });
        const allocation = page.getByRole('region', {
            name: 'Resource allocation',
        });
        const history = page.getByRole('region', {
            name: 'Simulation history',
        });
        assert.equal(await page.locator('.studio-node').count(), 41);
        observations.graphAccessibility.studioDark = await verifyGraphAccessibility(page);
        await capture(page, 'workspace-dark');

        await builder
            .getByRole('button', { name: 'Capture current graph' })
            .click();
        await page.waitForURL('**/simulations?snapshot=*');
        await builder
            .getByLabel('Scenario template')
            .selectOption({ label: 'Teacher shortage' });
        await builder
            .getByLabel('Description (optional)')
            .fill('Synthetic weekly capacity experiment');
        await inspector.getByText('Alder', { exact: true }).waitFor();
        await capture(page, 'scenario-builder');

        let submitted = 0;
        page.on('request', (request) => {
            if (request.method() === 'POST' && request.url() === studioUrl)
                submitted++;
        });
        let continueRequest;
        const release = new Promise((resolve) => {
            continueRequest = resolve;
        });
        const latency = async (route) => {
            if (
                route.request().method() === 'POST' &&
                route.request().url() === studioUrl
            )
                await release;
            await route.continue();
        };
        await page.route('**/simulations', latency);
        await builder
            .getByRole('button', { name: 'Run simulation', exact: true })
            .click();
        await builder.getByRole('button', { name: 'Submitting…' }).waitFor();
        assert.equal(
            await builder
                .getByRole('button', { name: 'Submitting…' })
                .isDisabled(),
            true,
        );
        await capture(page, 'submitting');
        await actAndMeasure(
            page,
            'teacher_result_ms_after_submit_release',
            async () => continueRequest(),
            intelligence.getByText('90.63%', { exact: true }).first(),
        );
        await page.unroute('**/simulations', latency);
        assert.equal(submitted, 1);
        const teacherUrl = page.url();
        const comparison = await intelligence
            .getByRole('row')
            .allTextContents();
        assert.ok(comparison.includes('Allocated3229-3'));
        assert.ok(comparison.includes('Uncovered03+3'));
        assert.ok(comparison.includes('Coverage100.00%90.63%-9.38 pp'));
        await graph
            .getByRole('button', { name: 'Baseline', exact: true })
            .click();
        assert.equal(
            await graph
                .getByRole('button', { name: 'Baseline', exact: true })
                .getAttribute('aria-pressed'),
            'true',
        );
        await graph
            .getByRole('button', { name: 'Outcome', exact: true })
            .click();
        await graph
            .getByLabel('Impact', { exact: true })
            .selectOption('Indirectly affected');
        const filtered = graph.getByText(/^3 of 41 entities/);
        await filtered.waitFor();
        await actAndMeasure(
            page,
            'filter_ms',
            () => graph.getByLabel('Search graph').fill('Mathematics'),
            graph.getByText(/^1 of 41 entities/),
        );
        await graph.getByLabel('Search graph').fill('');
        await graph.getByLabel('Impact', { exact: true }).selectOption('all');
        await actAndMeasure(
            page,
            'causal_highlight_ms',
            () =>
                intelligence
                    .getByRole('button', { name: /Mathematics · Indirect/ })
                    .click(),
            graph.getByText(/Selected causal path highlighted/),
        );
        await inspector
            .getByRole('button', { name: 'Highlight causal path 1' })
            .waitFor();
        assert.ok(
            await page
                .locator('.react-flow__edge-path')
                .evaluateAll((paths) =>
                    paths.some(
                        (item) => getComputedStyle(item).strokeWidth === '4px',
                    ),
                ),
        );
        const zoomBefore = await page
            .locator('.react-flow__viewport')
            .evaluate((element) => element.style.transform);
        await graph
            .getByRole('button', { name: 'Zoom to causal path' })
            .click();
        await page.waitForFunction(
            (before) =>
                document.querySelector('.react-flow__viewport').style
                    .transform !== before,
            zoomBefore,
        );
        await capture(page, 'teacher-result');
        await graph.getByRole('button', { name: 'Causal path only' }).click();
        await graph.getByText(/^2 of 41 entities · 1 relationship\b/).waitFor();
        await capture(page, 'focused-path');
        await graph.getByRole('button', { name: 'Causal path only' }).click();
        await allocation
            .getByLabel('Provider')
            .selectOption({ label: 'Birch' });
        assert.ok((await allocation.innerText()).includes('Mathematics'));
        assert.ok((await allocation.innerText()).includes('Science'));
        if (captures) {
            await allocation.screenshot({
                path: path.join(captures, 'allocation.png'),
                animations: 'disabled',
            });
            await inspector.screenshot({
                path: path.join(captures, 'causal-inspector.png'),
                animations: 'disabled',
            });
        }

        await graph.getByRole('button', { name: 'Expand graph' }).click();
        const dialog = page.getByRole('dialog', {
            name: 'Expanded simulation graph',
        });
        await dialog.waitFor();
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert.equal(
            await graph
                .getByRole('button', { name: 'Expand graph' })
                .evaluate((element) => element === document.activeElement),
            true,
        );
        const ratiosDark = await contrast(page);
        await page.emulateMedia({ colorScheme: 'light' });
        await page.waitForFunction(
            () => !document.documentElement.classList.contains('dark'),
        );
        const ratiosLight = await contrast(page);
        for (const ratios of [ratiosLight, ratiosDark]) {
            for (const name of [
                'panelText',
                'subduedText',
                'inputText',
                'graphNodeText',
            ])
                assert.ok(ratios[name] >= 4.5, name + ': ' + ratios[name]);
            for (const name of [
                'inputBorder',
                'graphNodeBorder',
                'graphEdge',
                'chart',
                'focus',
            ])
                assert.ok(ratios[name] >= 3, name + ': ' + ratios[name]);
        }
        await capture(page, 'teacher-result-light');

        await page.goto(graphUrl);
        await page
            .getByRole('button', { name: 'Structured list', exact: true })
            .click();
        await page.getByRole('button', { name: 'Alder', exact: true }).click();
        await page.getByLabel('Label', { exact: true }).fill('Alder (renamed)');
        await page.getByRole('button', { name: 'Save entity' }).click();
        await page
            .getByRole('button', { name: 'Alder (renamed)', exact: true })
            .waitFor();
        await page.goto(studioUrl);
        await builder
            .getByLabel('Scenario template')
            .selectOption({ label: 'Primary server failure' });
        await actAndMeasure(
            page,
            'infrastructure_result_ms',
            () =>
                builder
                    .getByRole('button', {
                        name: 'Run simulation',
                        exact: true,
                    })
                    .click(),
            intelligence.getByRole('button', {
                name: /Primary server · Direct/,
            }),
        );
        const redundancyUrl = page.url();
        await graph
            .getByRole('button', { name: 'Graph list', exact: true })
            .click();
        const portal = graph.getByRole('button', {
            name: /School portal running · Unchanged/,
        });
        await portal.focus();
        await page.keyboard.press('Enter');
        await inspector
            .getByText(/ANY · Satisfied · Redundancy preserved/)
            .waitFor();
        await inspector
            .getByText(/Functioning providers · Backup server/)
            .waitFor();
        await graph
            .getByRole('button', { name: /Backup server running · Unchanged/ })
            .waitFor();
        await graph
            .getByRole('button', {
                name: /Primary server unavailable · Directly modified/,
            })
            .waitFor();
        assert.equal(
            await portal.evaluate(
                (element) => getComputedStyle(element).outlineStyle,
            ),
            'solid',
        );
        await capture(page, 'infrastructure-redundancy');

        await history.getByLabel('Scenario search').fill('Teacher');
        await history.getByLabel('Run status').selectOption('completed');
        await history.getByRole('button', { name: 'Filter history' }).click();
        await page.waitForURL(/q=Teacher/);
        assert.equal(
            await history.getByRole('link', { name: /Open run/ }).count(),
            1,
        );
        await capture(page, 'history');
        await actAndMeasure(
            page,
            'history_reopen_ms',
            () =>
                history
                    .getByRole('link', { name: 'Open run Teacher shortage' })
                    .click(),
            intelligence.getByText('90.63%', { exact: true }).first(),
        );
        assert.equal(page.url(), teacherUrl);
        assert.equal(submitted, 2);
        await builder
            .getByRole('button', { name: 'Alder', exact: true })
            .waitFor();
        assert.equal(
            await builder.getByText('Alder (renamed)', { exact: true }).count(),
            0,
        );
        await builder
            .getByRole('button', { name: 'Duplicate scenario' })
            .click();
        await builder.getByLabel('Event 1 entity').waitFor();
        assert.equal(
            await builder.getByLabel('Scenario name').inputValue(),
            'Copy of Teacher shortage',
        );

        await page.goto(redundancyUrl);
        await builder
            .getByRole('button', { name: 'Duplicate scenario' })
            .click();
        await builder.getByRole('button', { name: 'Add event' }).click();
        await builder
            .getByLabel('Event 2 entity')
            .selectOption({ label: 'Backup server' });
        await builder.getByRole('button', { name: 'Move event 2 up' }).click();
        assert.equal(
            await builder
                .getByLabel('Event 1 entity')
                .locator('option:checked')
                .innerText(),
            'Backup server',
        );
        await actAndMeasure(
            page,
            'multiple_events_ms',
            () =>
                builder
                    .getByRole('button', {
                        name: 'Run simulation',
                        exact: true,
                    })
                    .click(),
            intelligence.getByRole('button', {
                name: /School portal · Indirect · unavailable/,
            }),
        );
        for (const width of [320, 768, 390]) {
            await page.setViewportSize({ width, height: 844 });
            const layout = await intelligence.evaluate(async (panel) => {
                await new Promise((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve)),
                );
                const main = panel.closest('main');
                const panelFits =
                    panel.getBoundingClientRect().right <=
                    main.getBoundingClientRect().right;
                const comparisonTables = Array.from(
                    panel.querySelectorAll('table'),
                );
                const finalColumnsReachable = comparisonTables.every((table) => {
                    const wrapper = table.parentElement;
                    const change = table.querySelector('thead th:last-child');
                    wrapper.scrollLeft = wrapper.scrollWidth;
                    const right = change.getBoundingClientRect().right;
                    const reachable =
                        right <= wrapper.getBoundingClientRect().right + 1 &&
                        right <= window.innerWidth + 1;
                    wrapper.scrollLeft = 0;
                    return reachable;
                });

                return {
                    pageFits:
                        document.documentElement.scrollWidth <= window.innerWidth,
                    panelFits,
                    hasComparisonTables: comparisonTables.length >= 2,
                    finalColumnsReachable,
                };
            });
            assert.deepEqual(
                layout,
                {
                    pageFits: true,
                    panelFits: true,
                    hasComparisonTables: true,
                    finalColumnsReachable: true,
                },
                `Comparison columns are clipped at ${width}px`,
            );
        }
        await page
            .getByRole('navigation', { name: 'Studio sections' })
            .getByRole('link', { name: 'Impact' })
            .click();
        await capture(page, 'mobile');
        await page.setViewportSize({ width: 1680, height: 1050 });
        await page.goto(studioUrl);
        await builder
            .getByLabel('Scenario name')
            .fill('Synthetic twenty-event workload');
        for (let index = 1; index <= 20; index++) {
            await builder.getByRole('button', { name: 'Add event' }).click();
            await builder
                .getByLabel('Event ' + index + ' entity', { exact: true })
                .selectOption({ index: 1 });
        }
        await actAndMeasure(
            page,
            'twenty_event_result_ms',
            () =>
                builder
                    .getByRole('button', {
                        name: 'Run simulation',
                        exact: true,
                    })
                    .click(),
            intelligence.getByText(/^20 direct ·/),
        );
        observations.largerResult = await intelligence
            .getByText(/^20 direct ·/)
            .innerText();

        if (process.env.STUDIO_FAILURE_BASE_URL) {
            await page.goto(
                process.env.STUDIO_FAILURE_BASE_URL +
                    new URL(studioUrl).pathname,
            );
            await builder
                .getByLabel('Scenario template')
                .selectOption({ label: 'Primary server failure' });
            await builder
                .getByRole('button', { name: 'Run simulation', exact: true })
                .click();
            await page
                .getByRole('alert')
                .getByText(/The engine could not be reached/)
                .waitFor();
            assert.equal(
                await intelligence
                    .getByRole('heading', { name: 'Baseline vs outcome' })
                    .count(),
                0,
            );
            await builder
                .getByRole('button', { name: 'Duplicate scenario' })
                .waitFor();
            observations.failure =
                'Failed status, actionable guidance, no outcome metrics';
            await capture(page, 'failed-service');
        }

        await page.goto(base + '/organizations');
        await page
            .getByRole('textbox', { name: 'Name', exact: true })
            .fill('Infrastructure-only fixture');
        await page
            .getByRole('textbox', { name: 'Slug' })
            .fill('infra-' + syntheticId);
        await page
            .getByRole('button', { name: 'Create organisation', exact: true })
            .click();
        const workspaces = page.getByRole('link', {
            name: 'Open Nexus Graph',
            exact: true,
        });
        await workspaces.first().waitFor();
        const activeGraph = page
            .locator('nav[aria-label="Main navigation"]')
            .getByRole('link', { name: 'Nexus Graph', exact: true });
        await activeGraph.click();
        await page.getByRole('button', { name: 'Set up graph types' }).click();
        await page
            .getByRole('button', { name: 'Add entity', exact: true })
            .click();
        await page
            .getByLabel('Entity type', { exact: true })
            .selectOption({ label: 'Server' });
        await page
            .getByLabel('Code', { exact: true })
            .fill('standalone-server');
        await page
            .getByLabel('Label', { exact: true })
            .fill('Standalone server');
        await page.getByRole('button', { name: 'Create entity' }).click();
        await page.getByText('1 entities · 0 directed relationships').waitFor();
        await page.getByRole('link', { name: 'Open Impact Studio' }).click();
        await builder
            .getByLabel('Scenario name')
            .fill('Standalone server outage');
        await builder.getByRole('button', { name: 'Add event' }).click();
        await builder
            .getByLabel('Event 1 entity', { exact: true })
            .selectOption({ label: 'Standalone server' });
        await builder
            .getByRole('button', { name: 'Run simulation', exact: true })
            .click();
        await intelligence
            .getByText(/This snapshot has no capacity metrics/)
            .waitFor();
        await allocation
            .getByText(/No provider capacity is recorded in this result/)
            .waitFor();
        observations.missingMetrics =
            'Operational outcomes visible, capacity absence explained';
        observations.decisionComparison = await verifyDecisionComparison(page, teacherUrl);
        assert.deepEqual(errors, []);
        observations.teacher = {
            required: 32,
            baselineAllocated: 32,
            outcomeAllocated: 29,
            shortage: 3,
            coverage: '90.63%',
        };
        observations.redundancy = {
            primary: 'unavailable',
            backup: 'running',
            rule: 'ANY satisfied',
            portal: 'running',
        };
        observations.multiEvent = {
            primary: 'unavailable',
            backup: 'unavailable',
            portal: 'unavailable',
        };
        console.log(
            JSON.stringify({
                result: 'passed',
                timings,
                contrast: { dark: ratiosDark, light: ratiosLight },
                observations,
            }),
        );
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error.stack);
    process.exitCode = 1;
});
