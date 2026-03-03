# Momir in Real Life

This is an app that lets you play [Momir Basic](https://magic.wizards.com/en/formats/momir-basic) in real life.
It connects to a thermal printer (specifically a Goojprt PT-210) and prints a random card for a specific mana value.

## Building instructions

While I do provide a [release](https://github.com/Cyklan/Real-Life-Momir/releases/tag/V1.0.2), you might want to build the app from source (e.g. because you have a different printer).

### Requirements

- Android phone
- Thermal printer
- expo.dev account

### Instructions

Download the repo, change your values around and build the app using

```sh
eas build -p android --profile preview
```

If you don't have eas installed, install it with `npm install -g eas-cli` or run `npx eas-cli build -p android --profile preview`.

## Questions

### Is there an iOS version?

No (even though I wish there was). The printer I have isn't compatible with iOS (and I think the library I use to connect to it isn't either lol).

### Isn't the "Get Permissions" button kinda useless?

Yes.

### What printer do you use?

Goojprt PT-210

### What printer can I use?

Any printer probably. If you want the app to work out of the box, use one that has a display name that includes either `210` or `MTP`. Recommended paper width is 58mm.

### What is the latest set supported?

Probably the most recent one. Check the release, it'll probably say so.

### It's not working

That's not a question. Also, there is no reconnection logic. If you exit out of the app it will most likely disconnect from the printer and you'll have to hard restart the app.

### Can there be other languages?

Yes. You'll have to go through the trouble to make a new database file for that, though.
