# Reflection

I built this project with the help of an AI coding assistant, because learning to work that way was part of the task. These are the things that stayed with me.

## What was hardest, and why?

The AI suggestions. Getting an answer from an AI was the easy part. Trusting the answer was hard. In one test I asked for films under 100 minutes and got one that was exactly 100 minutes long. Another time a good suggestion was thrown away, because the film database listed a different year for it. So the app now looks up every film before showing it, and checks the running time and year itself.

I also wanted the whole project to be free. The Claude API has no free plan, so I asked if I could use Gemini, and that was fine. But the free models are often busy, so the app tries three of them, one after another. Even then it sometimes has to say "try again".

The other hard part was all the setup. OMDb, Firebase, Gemini, Vercel and Sentry each have their own website, keys and settings. More than once I was stuck just looking for the right page.

## What would I do differently?

I would check the prices of every service before choosing it, not halfway through.

I would also test in a real browser much earlier. My unit tests were all passing, but the browser tests still found real bugs. The one I remember best: if you tapped the heart right after a page loaded, the film wasn't saved, even if you were signed in. I would never have noticed that by clicking around slowly.

And I would measure speed from the start, on a quiet computer. Near the end, one page looked too slow, and I nearly changed code that was fine. The most likely reason was a development server I had forgotten about, which was using up my laptop. After stopping it, the same page passed.

## What was one unexpected lesson?

"The build worked" doesn't mean "the app works".

On my computer everything was fine. When the project was built the way Vercel builds it, there was no failed build and no big red message, but every server function crashed as soon as it was called. The site would have opened with no films in it. The cause was a few missing lines in one settings file.

Now I don't call something finished until I have opened the live site and used it myself.
