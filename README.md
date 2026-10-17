# Aercrist

Aercrist turns large language models into cores that use ten to a thousand times less power, and are hard to copy.

We design brain-inspired neuromorphic cores for transformers and large language models. AI labs can have us build a core pipeline that ships a new core every three months, each one built for their latest model, or use our design services and design licences to protect their models in silicon. Teams that run models can buy our cores, tuned for power, speed or context capacity.

The public site is this app. The domain is expected to be [aercrist.com](https://aercrist.com). Contact mail is ben@aercrist.com.

## Register interest form

The form posts to a Google Form. Its `formResponse` URL, entry IDs and choice values are in `src/lib/interest-config.ts`, and they must match the live form exactly. The form posts with `no-cors`, so Google's reply can't be read and a mismatch fails without an error.
