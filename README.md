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

To use a language model, host it on a Hugging Face Space and set `VITE_TUTOR_SPACE` to its name (`username/space-name`). The Space needs an endpoint called `/explain` that takes `question`, `level` (`primary`, `jss` or `ss`) and `simpler` (true or false), and returns JSON:

```json
{
  "status": "ok",
  "headline": "One pen is ₦150",
  "equation": "3x + 200 = 650",
  "answer": 150,
  "unit": "naira",
  "steps": [{ "text": "Take the book away from both sides.", "maths": "3x = 450" }]
}
```

`status` can also be `unclear` (with a `message`) or `offtopic`. The site solves the equation itself and hides any answer that does not match.

## Credits

Design adapted from [Eduflix Mobile Education Application](https://www.figma.com/community/file/1320603899831100076/eduflix-mobile-education-application) on Figma Community, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes were made. Font: Kanit, SIL Open Font License.
