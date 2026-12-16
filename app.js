/**
 * Accessible Recipe View — Application Logic
 *
 * Responsibilities:
 *  1. Recipe dataset with diverse measurement types (integers, decimals,
 *     fractions, ranges, non-scalable "to taste" items, and singular/plural nouns).
 *  2. Human-friendly fraction/decimal formatting paired with screen-reader text.
 *  3. Servings scaling state (clamped 1–24) with debounced input & immediate
 *     button announcements via a polite aria-live status region.
 *  4. Narrow-screen (< 768px) WAI-ARIA tablist with keyboard navigation,
 *     scroll-position memory, and synced inline Quick Ingredients reference.
 *  5. Ingredient check-off & step completion state with safe focus management.
 */

(function () {
  'use strict';

  /* ========================================================================
     1. Recipe Data Model
     ======================================================================== */
  const RECIPE = {
    title: 'Spiced Chickpea & Coconut Stew',
    baseServings: 4,
    minServings: 1,
    maxServings: 24,
    ingredientGroups: [
      {
        id: 'stew',
        heading: 'For the Stew',
        items: [
          {
            id: 'olive-oil',
            quantity: 2,
            unitSingular: 'tablespoon',
            unitPlural: 'tablespoons',
            name: 'extra-virgin olive oil',
          },
          {
            id: 'yellow-onion',
            quantity: 1,
            unitSingular: 'medium',
            unitPlural: 'medium',
            nameSingular: 'yellow onion',
            namePlural: 'yellow onions',
            prep: ', finely diced',
          },
          {
            id: 'garlic',
            quantity: 4,
            unitSingular: 'clove',
            unitPlural: 'cloves',
            name: 'garlic',
            prep: ', finely minced',
          },
          {
            id: 'ginger',
            quantity: 1.5,
            unitSingular: 'tablespoon',
            unitPlural: 'tablespoons',
            name: 'fresh ginger',
            prep: ', finely grated',
          },
          {
            id: 'cumin',
            quantity: 2,
            unitSingular: 'teaspoon',
            unitPlural: 'teaspoons',
            name: 'ground cumin',
          },
          {
            id: 'turmeric',
            quantity: 1.5,
            unitSingular: 'teaspoon',
            unitPlural: 'teaspoons',
            name: 'ground turmeric',
          },
          {
            id: 'red-pepper',
            quantity: 0.75,
            unitSingular: 'teaspoon',
            unitPlural: 'teaspoons',
            name: 'crushed red pepper flakes',
          },
          {
            id: 'paprika',
            quantity: 0.5,
            unitSingular: 'teaspoon',
            unitPlural: 'teaspoons',
            name: 'smoked paprika',
          },
          {
            id: 'chickpeas',
            quantity: 2,
            unitSingular: 'can',
            unitPlural: 'cans',
            note: '(15 oz / 425 g)',
            name: 'chickpeas',
            prep: ', drained and rinsed',
          },
          {
            id: 'coconut-milk',
            quantity: 1,
            unitSingular: 'can',
            unitPlural: 'cans',
            note: '(14 oz / 400 ml)',
            name: 'full-fat coconut milk',
          },
          {
            id: 'broth',
            quantity: 2.5,
            unitSingular: 'cup',
            unitPlural: 'cups',
            name: 'low-sodium vegetable broth',
          },
          {
            id: 'greens',
            quantity: 4,
            unitSingular: 'cup',
            unitPlural: 'cups',
            name: 'packed baby spinach or lacinato kale',
            prep: ', roughly chopped',
          },
          {
            id: 'salt-pepper',
            scalable: false,
            displayQty: 'To taste',
            name: 'fine sea salt and freshly cracked black pepper',
          },
        ],
      },
      {
        id: 'finish',
        heading: 'To Finish & Serve',
        items: [
          {
            id: 'lime-juice',
            min: 1,
            max: 2,
            unitSingular: 'tablespoon',
            unitPlural: 'tablespoons',
            name: 'fresh lime juice',
          },
          {
            id: 'cilantro',
            quantity: 1 / 3,
            unitSingular: 'cup',
            unitPlural: 'cups',
            name: 'fresh cilantro leaves',
            prep: ', roughly chopped',
          },
          {
            id: 'yogurt',
            quantity: 0.5,
            unitSingular: 'cup',
            unitPlural: 'cups',
            name: 'plain coconut or Greek yogurt',
            prep: ', for swirling',
          },
          {
            id: 'flatbread',
            scalable: false,
            displayQty: 'For serving',
            name: 'warm flatbread or steamed basmati rice',
          },
        ],
      },
    ],
    steps: [
      {
        id: 'step-1',
        number: 1,
        title: 'Bloom the aromatics',
        parts: [
          'Warm ',
          { ref: 'olive-oil', shortName: 'olive oil' },
          ' in a heavy Dutch oven or deep skillet over medium heat. Add ',
          { ref: 'yellow-onion', shortNameSingular: 'diced onion', shortNamePlural: 'diced onions' },
          ' with a pinch of salt and cook for 6 to 7 minutes, stirring occasionally, until translucent and lightly golden at the edges. Stir in ',
          { ref: 'garlic', shortName: 'garlic' },
          ' and ',
          { ref: 'ginger', shortName: 'grated ginger' },
          ' and cook for 1 minute until fragrant.',
        ],
      },
      {
        id: 'step-2',
        number: 2,
        title: 'Toast the spices & crisp the chickpeas',
        parts: [
          'Add ',
          { ref: 'cumin', shortName: 'ground cumin' },
          ', ',
          { ref: 'turmeric', shortName: 'ground turmeric' },
          ', ',
          { ref: 'red-pepper', shortName: 'red pepper flakes' },
          ', and ',
          { ref: 'paprika', shortName: 'smoked paprika' },
          ', stirring for 30 seconds until deeply aromatic. Tip in ',
          { ref: 'chickpeas', shortName: 'chickpeas' },
          ' and cook undisturbed for 2 minutes, then stir and cook 2 minutes more until lightly crisped and coated in spice oil.',
        ],
        tip: 'Tip: Listen for a lively sizzle—toasting dry spices directly in oil unlocks their aroma without scorching.',
      },
      {
        id: 'step-3',
        number: 3,
        title: 'Simmer with coconut milk & broth',
        parts: [
          'Pour in ',
          { ref: 'coconut-milk', shortName: 'coconut milk' },
          ' and ',
          { ref: 'broth', shortName: 'vegetable broth' },
          ', using a wooden spoon to scrape up every spiced bit from the bottom of the pot. Bring to a brisk simmer, then lower the heat to medium-low and simmer uncovered for 18 minutes, stirring occasionally.',
        ],
      },
      {
        id: 'step-4',
        number: 4,
        title: 'Mash lightly for velvety body',
        parts: [
          'Using the back of a wooden spoon or potato masher, gently crush about a quarter of the chickpeas against the side of the pot. Stir well and simmer 3 minutes more until the broth turns naturally rich and velvety.',
        ],
      },
      {
        id: 'step-5',
        number: 5,
        title: 'Wilt the greens & balance seasoning',
        parts: [
          'Fold in ',
          { ref: 'greens', shortName: 'chopped greens' },
          ' a handful at a time and simmer for 3 minutes until tender and bright green. Taste the stew and season generously with sea salt and freshly cracked black pepper.',
        ],
      },
      {
        id: 'step-6',
        number: 6,
        title: 'Brighten & serve',
        parts: [
          'Remove the pot from heat and stir in ',
          { ref: 'lime-juice', shortName: 'fresh lime juice' },
          '. Ladle into warm bowls, swirl each portion with ',
          { ref: 'yogurt', shortName: 'yogurt' },
          ', scatter with ',
          { ref: 'cilantro', shortName: 'fresh cilantro' },
          ', and serve alongside warm flatbread or steamed basmati rice.',
        ],
      },
    ],
  };

  /* Build fast lookup map of ingredients by id */
  const ALL_INGREDIENTS = RECIPE.ingredientGroups.flatMap((g) => g.items);
  const INGREDIENT_BY_ID = Object.fromEntries(ALL_INGREDIENTS.map((item) => [item.id, item]));

  /* ========================================================================
     2. Fraction & Number Formatting Utilities
     ======================================================================== */
  const COMMON_FRACTIONS = [
    { value: 1 / 8, visual: '1/8', spokenSolo: 'one eighth', spokenMixed: 'an eighth' },
    { value: 1 / 4, visual: '1/4', spokenSolo: 'one quarter', spokenMixed: 'a quarter' },
    { value: 1 / 3, visual: '1/3', spokenSolo: 'one third', spokenMixed: 'a third' },
    { value: 3 / 8, visual: '3/8', spokenSolo: 'three eighths', spokenMixed: 'three eighths' },
    { value: 1 / 2, visual: '1/2', spokenSolo: 'one half', spokenMixed: 'a half' },
    { value: 5 / 8, visual: '5/8', spokenSolo: 'five eighths', spokenMixed: 'five eighths' },
    { value: 2 / 3, visual: '2/3', spokenSolo: 'two thirds', spokenMixed: 'two thirds' },
    { value: 3 / 4, visual: '3/4', spokenSolo: 'three quarters', spokenMixed: 'three quarters' },
    { value: 7 / 8, visual: '7/8', spokenSolo: 'seven eighths', spokenMixed: 'seven eighths' },
  ];

  const FRACTION_EPSILON = 0.015;

  /**
   * Formats a positive scaled quantity into a human-friendly fraction or clean
   * decimal, along with a screen-reader-friendly spoken string.
   *
   * @param {number} value
   * @returns {{ visual: string, spoken: string, numeric: number }}
   */
  function formatNumber(value) {
    if (!Number.isFinite(value) || value <= 0) {
      return { visual: '0', spoken: '0', numeric: 0 };
    }

    const whole = Math.floor(value);
    const remainder = value - whole;

    // Close to lower integer (avoid snapping tiny positive quantities to 0)
    if (remainder < FRACTION_EPSILON && whole > 0) {
      const str = String(whole);
      return { visual: str, spoken: str, numeric: whole };
    }

    // Close to upper integer
    if (1 - remainder < FRACTION_EPSILON) {
      const rounded = whole + 1;
      const str = String(rounded);
      return { visual: str, spoken: str, numeric: rounded };
    }

    // Match common culinary fractions
    let closest = null;
    let smallestDiff = FRACTION_EPSILON;

    for (const frac of COMMON_FRACTIONS) {
      const diff = Math.abs(remainder - frac.value);
      if (diff <= smallestDiff) {
        smallestDiff = diff;
        closest = frac;
      }
    }

    if (closest) {
      const numeric = whole + closest.value;
      if (whole === 0) {
        return {
          visual: closest.visual,
          spoken: closest.spokenSolo,
          numeric,
        };
      }
      return {
        visual: `${whole} ${closest.visual}`,
        spoken: `${whole} and ${closest.spokenMixed}`,
        numeric,
      };
    }

    // Fallback to clean decimal (2 decimal places if < 1, 1 decimal place if >= 1)
    const precision = value < 1 ? 2 : 1;
    let roundedDecimal = Number(value.toFixed(precision));
    if (roundedDecimal === 0) {
      roundedDecimal = 0.01;
    }
    const str = String(roundedDecimal);
    return { visual: str, spoken: str, numeric: roundedDecimal };
  }

  /**
   * Formats a scalable min–max range cleanly (e.g., "1–2" / "1 to 2").
   *
   * @param {number} minValue
   * @param {number} maxValue
   * @returns {{ visual: string, spoken: string, numeric: number }}
   */
  function formatRange(minValue, maxValue) {
    const minF = formatNumber(minValue);
    const maxF = formatNumber(maxValue);

    if (minF.visual === maxF.visual) {
      return minF;
    }

    return {
      visual: `${minF.visual}\u2013${maxF.visual}`,
      spoken: `${minF.spoken} to ${maxF.spoken}`,
      numeric: maxF.numeric,
    };
  }

  /**
   * Computes scaled visual and spoken tokens for any ingredient item.
   *
   * @param {object} item
   * @param {number} servings
   * @returns {{
   *   scalable: boolean,
   *   qty: { visual: string, spoken: string, numeric: number } | null,
   *   unit: string,
   *   note: string,
   *   name: string,
   *   prep: string,
   *   displayQty: string
   * }}
   */
  function computeIngredientParts(item, servings) {
    if (item.scalable === false) {
      return {
        scalable: false,
        qty: null,
        unit: '',
        note: '',
        name: item.name,
        prep: '',
        displayQty: item.displayQty,
      };
    }

    const factor = servings / RECIPE.baseServings;
    const isRange = typeof item.min === 'number' && typeof item.max === 'number';
    const qty = isRange
      ? formatRange(item.min * factor, item.max * factor)
      : formatNumber(item.quantity * factor);

    // Culinary English uses singular for <= 1 (e.g., "1/2 cup", "1 clove") and plural for > 1.
    const isPlural = qty.numeric > 1.005;
    const unit = isPlural ? item.unitPlural || '' : item.unitSingular || '';
    const name = item.nameSingular
      ? isPlural
        ? item.namePlural
        : item.nameSingular
      : item.name;

    return {
      scalable: true,
      qty,
      unit,
      note: item.note || '',
      name,
      prep: item.prep || '',
      displayQty: '',
    };
  }

  /**
   * Formats a compact scale multiplier badge (e.g., "0.5×", "1.5×", "2×").
   *
   * @param {number} servings
   * @param {number} baseServings
   * @returns {string}
   */
  function formatScaleFactor(servings, baseServings) {
    if (servings === baseServings) {
      return '';
    }
    const ratio = servings / baseServings;
    const clean = Number(ratio.toFixed(2));
    return `${clean}\u00d7`;
  }

  /* ========================================================================
     3. Accessible DOM Helpers
     ======================================================================== */

  /**
   * Renders a quantity node that shows crisp fractions/ranges visually while
   * providing unambiguous spoken text for assistive technologies when needed.
   *
   * @param {HTMLElement} container
   * @param {{ visual: string, spoken: string }} qty
   */
  function renderQuantityContent(container, qty) {
    container.textContent = '';

    if (qty.visual === qty.spoken) {
      container.textContent = qty.visual;
      return;
    }

    const visualSpan = document.createElement('span');
    visualSpan.setAttribute('aria-hidden', 'true');
    visualSpan.textContent = qty.visual;

    const spokenSpan = document.createElement('span');
    spokenSpan.className = 'sr-only';
    spokenSpan.textContent = qty.spoken;

    container.append(visualSpan, spokenSpan);
  }

  /**
   * Populates a container element with formatted ingredient text (quantity,
   * pluralized unit, container note, pluralized name, prep note).
   *
   * @param {HTMLElement} container
   * @param {object} item
   * @param {number} servings
   */
  function renderIngredientText(container, item, servings) {
    const parts = computeIngredientParts(item, servings);
    container.textContent = '';

    if (!parts.scalable) {
      const qtySpan = document.createElement('span');
      qtySpan.className = 'ingredient-qty';
      qtySpan.textContent = `${parts.displayQty}: `;

      const nameSpan = document.createElement('span');
      nameSpan.textContent = parts.name;

      container.append(qtySpan, nameSpan);
      return;
    }

    const qtySpan = document.createElement('span');
    qtySpan.className = 'ingredient-qty';
    renderQuantityContent(qtySpan, parts.qty);
    container.append(qtySpan);

    if (parts.unit) {
      container.append(document.createTextNode(' '));
      const unitSpan = document.createElement('span');
      unitSpan.className = 'ingredient-unit';
      unitSpan.textContent = parts.unit;
      container.append(unitSpan);
    }

    if (parts.note) {
      container.append(document.createTextNode(' '));
      const noteSpan = document.createElement('span');
      noteSpan.className = 'ingredient-note';
      noteSpan.textContent = parts.note;
      container.append(noteSpan);
    }

    container.append(document.createTextNode(` ${parts.name}`));

    if (parts.prep) {
      const prepSpan = document.createElement('span');
      prepSpan.className = 'ingredient-note';
      prepSpan.textContent = parts.prep;
      container.append(prepSpan);
    }
  }

  /**
   * Populates an inline method step reference (e.g., "2 teaspoons ground cumin").
   *
   * @param {HTMLElement} container
   * @param {object} partRef
   * @param {number} servings
   */
  function renderInlineStepRef(container, partRef, servings) {
    const item = INGREDIENT_BY_ID[partRef.ref];
    if (!item) {
      return;
    }

    const parts = computeIngredientParts(item, servings);
    container.textContent = '';

    if (!parts.scalable || !parts.qty) {
      container.textContent = partRef.shortName || item.name;
      return;
    }

    const qtyWrapper = document.createElement('span');
    renderQuantityContent(qtyWrapper, parts.qty);
    container.append(qtyWrapper);

    if (parts.unit) {
      container.append(document.createTextNode(` ${parts.unit}`));
    }

    const isPlural = parts.qty.numeric > 1.005;
    const label = partRef.shortNameSingular
      ? isPlural
        ? partRef.shortNamePlural
        : partRef.shortNameSingular
      : partRef.shortName;

    if (label) {
      container.append(document.createTextNode(` ${label}`));
    }
  }

  /* ========================================================================
     4. Application Initialization & Controllers (Browser Only)
     ======================================================================== */
  function initApp() {
    // Core DOM references
    const statusRegion = document.getElementById('servings-status');
    const metaYield = document.getElementById('meta-yield');
    const recipeHeader = document.querySelector('.recipe-header');
    const stickyControls = document.getElementById('sticky-controls');

    // Servings controls
    const decBtn = document.getElementById('servings-dec');
    const incBtn = document.getElementById('servings-inc');
    const servingsInput = document.getElementById('servings-input');
    const scaleBadge = document.getElementById('scale-badge');
    const resetBtn = document.getElementById('servings-reset');
    const printServingsNote = document.getElementById('print-servings-note');

    // Navigation & panels
    const sectionNav = document.getElementById('section-nav');
    const tablist = sectionNav.querySelector('[role="tablist"]');
    const tabIngredients = document.getElementById('tab-ingredients');
    const tabMethod = document.getElementById('tab-method');
    const tabCountIngredients = document.getElementById('tab-count-ingredients');
    const tabCountMethod = document.getElementById('tab-count-method');

    const panelIngredients = document.getElementById('panel-ingredients');
    const panelMethod = document.getElementById('panel-method');
    const headingIngredients = document.getElementById('heading-ingredients');
    const headingMethod = document.getElementById('heading-method');

    const ingredientsContainer = document.getElementById('ingredients-container');
    const ingredientsProgress = document.getElementById('ingredients-progress');
    const clearIngredientsBtn = document.getElementById('clear-ingredients-btn');

    const quickIngredients = document.getElementById('quick-ingredients');
    const quickIngredientsTitle = document.getElementById('quick-ingredients-title');
    const quickIngredientsList = document.getElementById('quick-ingredients-list');

    const methodList = document.getElementById('method-list');
    const methodProgress = document.getElementById('method-progress');
    const clearStepsBtn = document.getElementById('clear-steps-btn');

    // Application State
    let currentServings = RECIPE.baseServings;
    let activeTab = 'ingredients'; // 'ingredients' | 'method'
    const checkedIngredients = new Set();
    const completedSteps = new Set();

    // Scroll-position memory per narrow-screen tab
    const scrollMemory = {
      ingredients: null,
      method: null,
    };

    // Timers for debounced typing announcements & live region refresh
    let typingDebounceTimer = null;
    let announceFlushTimer = null;

    // Cached dynamic DOM references for in-place updates (preserves focus & checkbox state)
    const ingredientTextNodes = new Map();
    const quickRefNodes = new Map();
    const inlineStepRefNodes = [];

    const desktopMediaQuery = window.matchMedia('(min-width: 768px)');

    /* ----------------------------------------------------------------------
       Live Region Announcements
       ---------------------------------------------------------------------- */
    function announce(message) {
      if (!statusRegion) {
        return;
      }
      window.clearTimeout(announceFlushTimer);
      statusRegion.textContent = '';

      // Short clear-then-write ensures identical boundary messages re-announce reliably
      announceFlushTimer = window.setTimeout(() => {
        statusRegion.textContent = message;
      }, 30);
    }

    function formatServingsLabel(count) {
      return `${count} ${count === 1 ? 'serving' : 'servings'}`;
    }

    /* ----------------------------------------------------------------------
       Initial Semantic Rendering (Ingredients, Quick Reference, Method)
       ---------------------------------------------------------------------- */
    function buildIngredientsDOM() {
      ingredientsContainer.textContent = '';
      quickIngredientsList.textContent = '';

      const quickUl = document.createElement('ul');
      quickUl.className = 'quick-ref-list';

      for (const group of RECIPE.ingredientGroups) {
        const groupSection = document.createElement('div');
        groupSection.className = 'ingredient-group';

        const groupHeading = document.createElement('h3');
        groupHeading.className = 'ingredient-group-title';
        groupHeading.id = `group-heading-${group.id}`;
        groupHeading.textContent = group.heading;

        const ul = document.createElement('ul');
        ul.className = 'ingredient-list';
        ul.setAttribute('aria-labelledby', groupHeading.id);

        for (const item of group.items) {
          // Primary Ingredients checklist item
          const li = document.createElement('li');
          li.className = 'ingredient-item';
          li.dataset.ingredientId = item.id;
          li.dataset.checked = 'false';

          const label = document.createElement('label');
          label.className = 'ingredient-label';

          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.className = 'ingredient-checkbox';
          checkbox.id = `ing-${item.id}`;
          checkbox.dataset.ingredientId = item.id;

          const textSpan = document.createElement('span');
          textSpan.className = 'ingredient-text';

          label.append(checkbox, textSpan);
          li.append(label);
          ul.append(li);

          ingredientTextNodes.set(item.id, textSpan);

          // Synced compact Quick Ingredients item (inside narrow-screen <details>)
          const quickLi = document.createElement('li');
          quickLi.className = 'quick-ref-item';
          quickLi.dataset.ingredientId = item.id;
          quickLi.dataset.checked = 'false';

          const quickText = document.createElement('span');
          const quickStatus = document.createElement('span');
          quickStatus.className = 'sr-only';
          quickLi.append(quickText, quickStatus);
          quickUl.append(quickLi);

          quickRefNodes.set(item.id, { li: quickLi, text: quickText, status: quickStatus });
        }

        groupSection.append(groupHeading, ul);
        ingredientsContainer.append(groupSection);
      }

      quickIngredientsList.append(quickUl);
    }

    function buildMethodDOM() {
      methodList.textContent = '';
      inlineStepRefNodes.length = 0;

      for (const step of RECIPE.steps) {
        const li = document.createElement('li');
        li.className = 'method-step';
        li.id = step.id;
        li.dataset.stepId = step.id;
        li.dataset.completed = 'false';

        // Header: Step number & title first, completion toggle second (strict visual = DOM order)
        const header = document.createElement('div');
        header.className = 'step-header';

        const heading = document.createElement('h3');
        heading.className = 'step-title';

        const badge = document.createElement('span');
        badge.className = 'step-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = String(step.number);

        const srPrefix = document.createElement('span');
        srPrefix.className = 'sr-only';
        srPrefix.textContent = `Step ${step.number}: `;

        const titleText = document.createElement('span');
        titleText.textContent = step.title;

        heading.append(badge, srPrefix, titleText);

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'step-toggle';
        toggleBtn.dataset.stepId = step.id;
        toggleBtn.setAttribute('aria-pressed', 'false');
        toggleBtn.setAttribute('aria-label', `Mark step ${step.number} (${step.title}) as completed`);
        toggleBtn.textContent = 'Mark done';

        header.append(heading, toggleBtn);
        li.append(header);

        // Instruction body with dynamically scaled inline ingredient callouts
        const body = document.createElement('p');
        body.className = 'step-body';

        for (const part of step.parts) {
          if (typeof part === 'string') {
            body.append(document.createTextNode(part));
          } else {
            const amountSpan = document.createElement('span');
            amountSpan.className = 'inline-amount';
            body.append(amountSpan);
            inlineStepRefNodes.push({ el: amountSpan, partRef: part });
          }
        }

        li.append(body);

        if (step.tip) {
          const tip = document.createElement('p');
          tip.className = 'step-tip';
          tip.textContent = step.tip;
          li.append(tip);
        }

        methodList.append(li);
      }
    }

    /* ----------------------------------------------------------------------
       Dynamic Scaling Updates
       ---------------------------------------------------------------------- */
    function updateScaledDisplays() {
      // Update all primary ingredients and Quick Ingredients reference items in place
      for (const item of ALL_INGREDIENTS) {
        const textNode = ingredientTextNodes.get(item.id);
        if (textNode) {
          renderIngredientText(textNode, item, currentServings);
        }

        const quickNode = quickRefNodes.get(item.id);
        if (quickNode) {
          renderIngredientText(quickNode.text, item, currentServings);
        }
      }

      // Update inline ingredient callouts within Method steps
      for (const entry of inlineStepRefNodes) {
        renderInlineStepRef(entry.el, entry.partRef, currentServings);
      }

      // Update metadata, scale badge, Quick Ingredients title, and print banner
      const servingsLabel = formatServingsLabel(currentServings);
      metaYield.textContent = servingsLabel;
      quickIngredientsTitle.textContent = `Quick Ingredients (${servingsLabel})`;
      printServingsNote.textContent =
        currentServings === RECIPE.baseServings
          ? `Original recipe: ${servingsLabel}`
          : `Scaled for ${servingsLabel} (original recipe: ${RECIPE.baseServings} servings)`;

      const factorText = formatScaleFactor(currentServings, RECIPE.baseServings);
      if (factorText) {
        scaleBadge.textContent = factorText;
        scaleBadge.hidden = false;
      } else {
        scaleBadge.textContent = '';
        scaleBadge.hidden = true;
      }

      // Update Reset button visibility
      resetBtn.hidden = currentServings === RECIPE.baseServings;

      // Update stepper boundary states using aria-disabled to preserve keyboard focus
      decBtn.setAttribute('aria-disabled', String(currentServings <= RECIPE.minServings));
      incBtn.setAttribute('aria-disabled', String(currentServings >= RECIPE.maxServings));

      // Keep desktop sticky sidebar offset synced if Reset button wrapped onto a new line
      syncStickyOffset();
    }

    /**
     * Applies a new serving size, updates UI, and dispatches either an immediate
     * or debounced aria-live announcement.
     *
     * @param {number} targetServings
     * @param {{ source?: string, announceImmediately?: boolean, customMessage?: string }} [options]
     */
    function applyServings(targetServings, options = {}) {
      const { source = 'button', announceImmediately = true, customMessage = '' } = options;
      const clamped = Math.min(
        RECIPE.maxServings,
        Math.max(RECIPE.minServings, Math.round(targetServings))
      );

      const changed = clamped !== currentServings;
      currentServings = clamped;

      if (source !== 'typing') {
        servingsInput.value = String(clamped);
      }

      updateScaledDisplays();

      window.clearTimeout(typingDebounceTimer);

      const message =
        customMessage ||
        `Recipe scaled to ${formatServingsLabel(clamped)}. Ingredient quantities updated.`;

      if (!changed && !customMessage) {
        return;
      }

      if (announceImmediately) {
        announce(message);
      } else {
        typingDebounceTimer = window.setTimeout(() => {
          announce(message);
        }, 350);
      }
    }

    /* ----------------------------------------------------------------------
       Progress Counters (Ingredients Gathered & Steps Completed)
       ---------------------------------------------------------------------- */
    function updateProgressDisplays() {
      const totalIngredients = ALL_INGREDIENTS.length;
      const checkedCount = checkedIngredients.size;
      ingredientsProgress.textContent = `${checkedCount} of ${totalIngredients} gathered`;
      tabCountIngredients.textContent = `${checkedCount}/${totalIngredients}`;
      clearIngredientsBtn.hidden = checkedCount === 0;

      const totalSteps = RECIPE.steps.length;
      const doneCount = completedSteps.size;
      methodProgress.textContent = `${doneCount} of ${totalSteps} steps completed`;
      tabCountMethod.textContent = `${doneCount}/${totalSteps}`;
      clearStepsBtn.hidden = doneCount === 0;
    }

    /* ----------------------------------------------------------------------
       Narrow-Screen Tab Switcher & Scroll-Position Memory
       ---------------------------------------------------------------------- */
    function getStickyPinY() {
      // Document Y coordinate where sticky controls pin flush to the viewport top
      return recipeHeader ? recipeHeader.offsetTop + recipeHeader.offsetHeight : 0;
    }

    function scrollToInstant(y) {
      try {
        window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
      } catch (_err) {
        window.scrollTo(0, Math.max(0, y));
      }
    }

    function switchTab(nextTab, { focusTab = false } = {}) {
      if (nextTab !== 'ingredients' && nextTab !== 'method') {
        return;
      }

      const previousTab = activeTab;
      const isNarrow = !desktopMediaQuery.matches;

      if (isNarrow && previousTab !== nextTab) {
        scrollMemory[previousTab] = window.scrollY;
      }

      activeTab = nextTab;

      const isIngredients = activeTab === 'ingredients';

      tabIngredients.setAttribute('aria-selected', String(isIngredients));
      tabIngredients.tabIndex = isIngredients ? 0 : -1;

      tabMethod.setAttribute('aria-selected', String(!isIngredients));
      tabMethod.tabIndex = isIngredients ? -1 : 0;

      if (isNarrow) {
        panelIngredients.hidden = !isIngredients;
        panelMethod.hidden = isIngredients;

        if (previousTab !== nextTab) {
          const pinY = getStickyPinY();
          const currentY = window.scrollY;
          const savedY = scrollMemory[nextTab];

          // Preserve place if user is scrolled past the header; stay put if still at top
          if (currentY >= pinY) {
            const targetY = savedY !== null && savedY >= pinY ? savedY : pinY;
            scrollToInstant(targetY);
          }
        }
      }

      if (focusTab) {
        const targetBtn = isIngredients ? tabIngredients : tabMethod;
        targetBtn.focus({ preventScroll: true });
      }
    }

    function syncViewportMode() {
      const isDesktop = desktopMediaQuery.matches;

      if (isDesktop) {
        sectionNav.hidden = true;
        quickIngredients.hidden = true;
        panelIngredients.hidden = false;
        panelMethod.hidden = false;
        panelIngredients.removeAttribute('role');
        panelMethod.removeAttribute('role');
      } else {
        sectionNav.hidden = false;
        quickIngredients.hidden = false;
        panelIngredients.setAttribute('role', 'tabpanel');
        panelMethod.setAttribute('role', 'tabpanel');
        panelIngredients.hidden = activeTab !== 'ingredients';
        panelMethod.hidden = activeTab !== 'method';
      }

      syncStickyOffset();
    }

    function syncStickyOffset() {
      if (!stickyControls) {
        return;
      }
      const height = Math.ceil(stickyControls.getBoundingClientRect().height);
      if (height > 0) {
        document.documentElement.style.setProperty('--sticky-bar-height', `${height}px`);
      }
    }

    /* ----------------------------------------------------------------------
       Event Wiring
       ---------------------------------------------------------------------- */

    // Stepper: Decrement
    decBtn.addEventListener('click', () => {
      if (currentServings <= RECIPE.minServings) {
        announce(`Minimum of ${RECIPE.minServings} serving reached.`);
        return;
      }
      applyServings(currentServings - 1, { source: 'button', announceImmediately: true });
    });

    // Stepper: Increment
    incBtn.addEventListener('click', () => {
      if (currentServings >= RECIPE.maxServings) {
        announce(`Maximum of ${RECIPE.maxServings} servings reached.`);
        return;
      }
      applyServings(currentServings + 1, { source: 'button', announceImmediately: true });
    });

    // Numeric Input: Debounced live updates while typing
    servingsInput.addEventListener('input', () => {
      const raw = servingsInput.value.trim();
      window.clearTimeout(typingDebounceTimer);

      if (raw === '') {
        return;
      }

      const parsed = Number.parseInt(raw, 10);
      if (Number.isNaN(parsed)) {
        return;
      }

      if (parsed >= RECIPE.minServings && parsed <= RECIPE.maxServings) {
        applyServings(parsed, { source: 'typing', announceImmediately: false });
      } else {
        // Wait briefly in case user is mid-edit before clamping out-of-range value
        typingDebounceTimer = window.setTimeout(() => {
          commitServingsInput();
        }, 450);
      }
    });

    function commitServingsInput() {
      window.clearTimeout(typingDebounceTimer);
      const raw = servingsInput.value.trim();
      const parsed = Number.parseInt(raw, 10);

      if (raw === '' || Number.isNaN(parsed)) {
        servingsInput.value = String(currentServings);
        return;
      }

      if (parsed < RECIPE.minServings) {
        applyServings(RECIPE.minServings, {
          source: 'commit',
          announceImmediately: true,
          customMessage: `Minimum of ${RECIPE.minServings} serving reached. Recipe scaled to ${RECIPE.minServings} serving. Ingredient quantities updated.`,
        });
        return;
      }

      if (parsed > RECIPE.maxServings) {
        applyServings(RECIPE.maxServings, {
          source: 'commit',
          announceImmediately: true,
          customMessage: `Maximum of ${RECIPE.maxServings} servings reached. Recipe scaled to ${RECIPE.maxServings} servings. Ingredient quantities updated.`,
        });
        return;
      }

      servingsInput.value = String(parsed);
      if (parsed !== currentServings) {
        applyServings(parsed, { source: 'commit', announceImmediately: true });
      }
    }

    servingsInput.addEventListener('change', commitServingsInput);
    servingsInput.addEventListener('blur', commitServingsInput);
    servingsInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        commitServingsInput();
      }
    });

    // Reset to Original Button (moves focus safely back to servings input before hiding)
    resetBtn.addEventListener('click', () => {
      applyServings(RECIPE.baseServings, {
        source: 'reset',
        announceImmediately: true,
        customMessage: `Servings reset to original ${formatServingsLabel(RECIPE.baseServings)}. Ingredient quantities updated.`,
      });
      servingsInput.focus();
    });

    // Narrow-Screen Tab Clicks
    tabIngredients.addEventListener('click', () => switchTab('ingredients'));
    tabMethod.addEventListener('click', () => switchTab('method'));

    // WAI-ARIA Tablist Keyboard Navigation (ArrowLeft, ArrowRight, Home, End)
    tablist.addEventListener('keydown', (event) => {
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowLeft': {
          event.preventDefault();
          const nextTab = activeTab === 'ingredients' ? 'method' : 'ingredients';
          switchTab(nextTab, { focusTab: true });
          break;
        }
        case 'Home':
          event.preventDefault();
          switchTab('ingredients', { focusTab: true });
          break;
        case 'End':
          event.preventDefault();
          switchTab('method', { focusTab: true });
          break;
        default:
          break;
      }
    });

    // Ingredient Check-Off Delegation
    ingredientsContainer.addEventListener('change', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || target.type !== 'checkbox') {
        return;
      }

      const id = target.dataset.ingredientId;
      if (!id) {
        return;
      }

      const isChecked = target.checked;
      if (isChecked) {
        checkedIngredients.add(id);
      } else {
        checkedIngredients.delete(id);
      }

      const li = target.closest('.ingredient-item');
      if (li) {
        li.dataset.checked = String(isChecked);
      }

      const quickNode = quickRefNodes.get(id);
      if (quickNode) {
        quickNode.li.dataset.checked = String(isChecked);
        quickNode.status.textContent = isChecked ? ' (gathered)' : '';
      }

      updateProgressDisplays();
    });

    // Clear Checked Ingredients (moves focus safely to Ingredients heading before hiding)
    clearIngredientsBtn.addEventListener('click', () => {
      checkedIngredients.clear();

      ingredientsContainer.querySelectorAll('.ingredient-checkbox').forEach((box) => {
        box.checked = false;
      });
      ingredientsContainer.querySelectorAll('.ingredient-item').forEach((li) => {
        li.dataset.checked = 'false';
      });
      for (const quickNode of quickRefNodes.values()) {
        quickNode.li.dataset.checked = 'false';
        quickNode.status.textContent = '';
      }

      updateProgressDisplays();
      announce('All ingredient checkmarks cleared.');
      headingIngredients.focus();
    });

    // Method Step Completion Toggle Delegation
    methodList.addEventListener('click', (event) => {
      const btn = event.target.closest('.step-toggle');
      if (!btn) {
        return;
      }

      const stepId = btn.dataset.stepId;
      const step = RECIPE.steps.find((s) => s.id === stepId);
      if (!step) {
        return;
      }

      const isNowDone = !completedSteps.has(stepId);
      if (isNowDone) {
        completedSteps.add(stepId);
      } else {
        completedSteps.delete(stepId);
      }

      btn.setAttribute('aria-pressed', String(isNowDone));
      btn.textContent = isNowDone ? '\u2713 Done' : 'Mark done';

      const stepEl = btn.closest('.method-step');
      if (stepEl) {
        stepEl.dataset.completed = String(isNowDone);
        const badge = stepEl.querySelector('.step-badge');
        if (badge) {
          badge.textContent = isNowDone ? '\u2713' : String(step.number);
        }
      }

      updateProgressDisplays();
    });

    // Reset Step Progress (moves focus safely to Method heading before hiding)
    clearStepsBtn.addEventListener('click', () => {
      completedSteps.clear();

      for (const step of RECIPE.steps) {
        const stepEl = document.getElementById(step.id);
        if (!stepEl) {
          continue;
        }
        stepEl.dataset.completed = 'false';
        const badge = stepEl.querySelector('.step-badge');
        if (badge) {
          badge.textContent = String(step.number);
        }
        const btn = stepEl.querySelector('.step-toggle');
        if (btn) {
          btn.setAttribute('aria-pressed', 'false');
          btn.textContent = 'Mark done';
        }
      }

      updateProgressDisplays();
      announce('All step completion markers reset.');
      headingMethod.focus();
    });

    // Responsive Breakpoint Listener & Sticky Height Observer
    if (typeof desktopMediaQuery.addEventListener === 'function') {
      desktopMediaQuery.addEventListener('change', syncViewportMode);
    } else if (typeof desktopMediaQuery.addListener === 'function') {
      desktopMediaQuery.addListener(syncViewportMode);
    }

    if (typeof ResizeObserver === 'function' && stickyControls) {
      const observer = new ResizeObserver(syncStickyOffset);
      observer.observe(stickyControls);
    } else {
      window.addEventListener('resize', syncStickyOffset);
    }

    // Boot
    buildIngredientsDOM();
    buildMethodDOM();
    updateScaledDisplays();
    updateProgressDisplays();
    syncViewportMode();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  }

  // Export pure helpers for optional Node-based unit verification
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      RECIPE,
      formatNumber,
      formatRange,
      computeIngredientParts,
      formatScaleFactor,
    };
  }
})();
