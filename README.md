# Maths Tutor

A website that explains two maths topics, word problems and simple interest, for Primary 4 to SS1. Pupils pick their class and every explanation is written for that level.

- 8 short lessons, each in three versions
- Practice with new questions every time, hints and worked answers
- Ask the Tutor: type a question and get the steps
- Progress is saved on the pupil's own device, with no sign-up

Built with React and Vite.

## Run it

Needs Node 20.19 or newer.

```bash
npm install
npm run dev
```

`npm test` checks the maths. `npm run build` makes the live version in `dist`.

## The tutor

Without any settings, the tutor uses fixed rules in `src/lib/read.js` and `src/lib/explain.js`.

To use the language model, put the `maths-tutor-api` folder on Render, then set `VITE_TUTOR_API` to its address, for example `https://maths-tutor-api.onrender.com`. In Vercel this is under **Settings > Environment Variables**. Redeploy after you change it.

The model reads the question and writes an equation:

```json
{ "status": "ok", "equation": "3x + 200 = 650" }
```

`status` can also be `unclear` (with a `message`) or `offtopic`. The model may also send `answer`, `unit`, `headline` and `steps`, and the site uses them when every sum is right.

The site solves the equation itself. It hides the answer when the equation cannot be solved, gives zero or less, gives a part of something that can only be counted whole (like 4.8 goats), uses numbers that are not in the question, forgets the 100 in percent, or when the model says `"sure": false`. When the fixed rules can also read the question, their answer wins. See `src/lib/reply.js` and `src/lib/working.js`.

## Credits

Design adapted from [Eduflix Mobile Education Application](https://www.figma.com/community/file/1320603899831100076/eduflix-mobile-education-application) on Figma Community, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. Font: Kanit, SIL Open Font License.
