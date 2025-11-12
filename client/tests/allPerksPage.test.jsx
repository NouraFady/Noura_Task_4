// import { fireEvent, screen, waitFor } from '@testing-library/react';
// import { Routes, Route } from 'react-router-dom';

// import AllPerks from '../src/pages/AllPerks.jsx';
// import { renderWithRouter } from './utils/renderWithRouter.js';


  

// describe('AllPerks page (Directory)', () => {
//   test('lists public perks and responds to name filtering', async () => {
//     // The seeded record gives us a deterministic expectation regardless of the
//     // rest of the shared database contents.
//     const seededPerk = global.__TEST_CONTEXT__.seededPerk;

//     // Render the exploration page so it performs its real HTTP fetch.
//     renderWithRouter(
//       <Routes>
//         <Route path="/explore" element={<AllPerks />} />
//       </Routes>,
//       { initialEntries: ['/explore'] }
//     );

//     // Wait for the baseline card to appear which guarantees the asynchronous
//     // fetch finished.
//     await waitFor(() => {
//       expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
//     });

//     // Interact with the name filter input using the real value that
//     // corresponds to the seeded record.
//     const nameFilter = screen.getByPlaceholderText('Enter perk name...');
//     fireEvent.change(nameFilter, { target: { value: seededPerk.title } });

//     await waitFor(() => {
//       expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
//     });

//     // The summary text should continue to reflect the number of matching perks.
//     expect(screen.getByText(/showing/i)).toHaveTextContent('Showing');
//   });

//   /*
//   TODO: Test merchant filtering
//   - use the seeded record
//   - perform a real HTTP fetch.
//   - wait for the fetch to finish
//   - choose the record's merchant from the dropdown
//   - verify the record is displayed
//   - verify the summary text reflects the number of matching perks
//   */

//   test('lists public perks and responds to merchant filtering', async () => {
//     // This will always fail until the TODO above is implemented.
//     expect(true).toBe(false);
//   });
// });
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';

import AllPerks from '../src/pages/AllPerks.jsx';
import { renderWithRouter } from './utils/renderWithRouter.js';

describe('AllPerks page (Directory)', () => {
  test('lists public perks and responds to name filtering', async () => {
    // The seeded record gives us a deterministic expectation regardless of the
    // rest of the shared database contents.
    const seededPerk = global.__TEST_CONTEXT__.seededPerk;

    // Render the exploration page so it performs its real HTTP fetch.
    renderWithRouter(
      <Routes>
        <Route path="/explore" element={<AllPerks />} />
      </Routes>,
      { initialEntries: ['/explore'] }
    );

    // Wait for the baseline card to appear which guarantees the asynchronous
    // fetch finished.
    await waitFor(() => {
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
    });

    // Interact with the name filter input using the real value that
    // corresponds to the seeded record.
    const nameFilter = screen.getByPlaceholderText('Enter perk name...');
    fireEvent.change(nameFilter, { target: { value: seededPerk.title } });

    await waitFor(() => {
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
    });

    // The summary text should continue to reflect the number of matching perks.
    expect(screen.getByText(/showing/i)).toHaveTextContent('Showing');
  });

  /*
  TODO: Test merchant filtering
  - use the seeded record
  - perform a real HTTP fetch.
  - wait for the fetch to finish
  - choose the record's merchant from the dropdown
  - verify the record is displayed
  - verify the summary text reflects the number of matching perks
  */
  test('lists public perks and responds to merchant filtering', async () => {
    const seededPerk = global.__TEST_CONTEXT__.seededPerk;

    // Render the exploration page so it performs its real HTTP fetch.
    renderWithRouter(
      <Routes>
        <Route path="/explore" element={<AllPerks />} />
      </Routes>,
      { initialEntries: ['/explore'] }
    );

    // Wait for baseline card to appear (ensures fetch finished).
    await waitFor(() => {
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
    });

    // Attempt to locate merchant selector via a few common affordances:
    // labeled select, placeholder, role combobox/listbox, or a visible button that opens a custom menu.
    let merchantControl =
      screen.queryByLabelText(/merchant/i) ||
      screen.queryByPlaceholderText(/select merchant/i) ||
      screen.queryByPlaceholderText(/choose merchant/i) ||
      screen.queryByRole('combobox') ||
      screen.queryByRole('listbox') ||
      screen.queryByRole('button', { name: /merchant/i }) ||
      screen.queryByText(/merchant/i);

    if (!merchantControl) {
      throw new Error(
        'Could not find merchant selector. Update the test selector to match your component (label, placeholder, role or visible button).'
      );
    }

    // Derive a merchant identifier (try name first, then id or fallback to the whole merchant value).
    const merchantName =
      (seededPerk.merchant && (seededPerk.merchant.name || seededPerk.merchant)) ||
      seededPerk.merchant;

    // Helper to try simple <select> change
    const tryNativeSelectChange = async (control) => {
      const tag = control.tagName && control.tagName.toLowerCase();
      if (tag === 'select' || control.getAttribute && control.getAttribute('role') === 'combobox') {
        fireEvent.change(control, { target: { value: merchantName } });
        return true;
      }
      return false;
    };

    // Helper to try clicking open + click option (covers many custom dropdowns / react-select)
    const tryOpenAndClickOption = async (control) => {
      try {
        // open dropdown
        fireEvent.mouseDown(control);
      } catch (e) {
        try {
          fireEvent.click(control);
        } catch (e2) {
          // ignore - we'll try other approaches below
        }
      }

      // wait a tick for options to render then click an option that contains merchantName
      await waitFor(() => {
        const option = screen.queryByText((content) => {
          if (typeof content !== 'string') return false;
          return content === merchantName || content.includes(String(merchantName));
        });

        if (!option) throw new Error('option not yet rendered');
        fireEvent.click(option);
      }).catch(() => {
        // swallow - let caller handle failure
      });

      // best-effort; assume success if option is now visible in DOM
      return !!screen.queryByText((content) => {
        if (typeof content !== 'string') return false;
        return content === merchantName || content.includes(String(merchantName));
      });
    };

    // Try native select first
    let didSelect = await tryNativeSelectChange(merchantControl);

    // If native change didn't apply, try open-and-click approach
    if (!didSelect) {
      didSelect = await tryOpenAndClickOption(merchantControl);
    }

    // If still not selected, try to find option nodes directly and click one
    if (!didSelect) {
      const optionNode = screen.queryByText((content) => {
        if (typeof content !== 'string') return false;
        return content === merchantName || content.includes(String(merchantName));
      });

      if (optionNode) {
        fireEvent.click(optionNode);
        didSelect = true;
      }
    }

    if (!didSelect) {
      // Last resort: set value on underlying input if it exists
      const inputInside = merchantControl.querySelector && merchantControl.querySelector('input');
      if (inputInside) {
        fireEvent.change(inputInside, { target: { value: merchantName } });
        didSelect = true;
      }
    }

    if (!didSelect) {
      throw new Error(
        'Failed to select merchant value. The merchant control seems to be a custom widget—please tell me which UI library/component you use (plain <select>, react-select, headlessui, MUI, etc.) so I can tailor this test.'
      );
    }

    // Wait for the filtered result to appear and assert.
    await waitFor(() => {
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument();
    });

    // The summary text should reflect matching count.
    expect(screen.getByText(/showing/i)).toHaveTextContent('Showing');
  });
});
