import type { LabModule } from './index.js';

const CITIES = [
  'Amsterdam', 'Berlin', 'Bern', 'Bergen', 'Boston', 'Cairo', 'Calgary', 'Chennai', 'Delhi', 'Denver',
  'Dublin', 'Lima', 'Lisbon', 'London', 'Madrid', 'Mumbai', 'Oslo', 'Paris', 'Perth', 'Rome', 'Sydney', 'Toronto',
];

const BY_COUNTRY: Record<string, string[]> = {
  india: ['Chennai', 'Delhi', 'Mumbai'],
  germany: ['Berlin', 'Hamburg', 'Munich'],
  canada: ['Calgary', 'Toronto', 'Vancouver'],
};

const REPORT_CSV = 'id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const elementsA: LabModule = {
  mutants: {
    'lab-select-wrong-value': 'Dropdowns page: the fruit select shows the chosen label but reports the value of the next option.',
    'lab-autocomplete-ignores-query': 'Dropdowns page: the city suggestions API ignores the query and always returns the first five cities.',
    'lab-date-off-by-one': 'Dates page: the custom date picker reports the day before the one you clicked.',
    'lab-date-blackout-selectable': 'Dates page: blackout dates can be clicked and selected.',
    'lab-frame-save-never-confirms': 'Frames page: saving the nickname in the child frame never shows the confirmation.',
    'lab-frame-nested-wrong-secret': 'Frames page: the inner nested frame shows the wrong secret code.',
    'lab-confirm-cancel-still-deletes': 'Dialogs page: pressing Cancel in the confirm dialog still deletes the file.',
    'lab-modal-empty-email-saves': 'Dialogs page: the modal saves an empty email instead of showing an error.',
    'lab-form-required-not-enforced': 'Forms page: the required Full name field is not enforced on submit.',
    'lab-form-checkbox-last-dropped': 'Forms page: the last ticked interest is missing from the result summary.',
    'lab-upload-accepts-exe': 'Files page: the upload check accepts .exe files.',
    'lab-download-empty': 'Files page: report.csv downloads with no content.',
  },
  register(app, ctx) {
    app.get('/api/lab/cities', async (req, res) => {
      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      await delay(150);
      let cities = CITIES.filter((c) => c.toLowerCase().includes(q));
      if (ctx.mutants(req).has('lab-autocomplete-ignores-query')) cities = CITIES.slice(0, 5);
      res.json({ query: q, cities: cities.slice(0, 8) });
    });

    app.get('/api/lab/cities-by-country', async (req, res) => {
      const country = typeof req.query.country === 'string' ? req.query.country.toLowerCase() : '';
      await delay(150);
      const cities = BY_COUNTRY[country];
      if (!cities) {
        res.status(404).json({ error: 'Unknown country' });
        return;
      }
      res.json({ country, cities });
    });

    app.get('/api/lab/download/report.csv', (req, res) => {
      const broken = ctx.mutants(req).has('lab-download-empty') || req.query.variant === 'empty';
      const body = broken ? '' : REPORT_CSV;
      res.set('Content-Type', 'text/csv; charset=utf-8');
      res.set('Content-Disposition', 'attachment; filename="report.csv"');
      res.send(body);
    });
  },
};
