import { Card } from '@/components/ui'
import { STANDARD_SOURCE } from '@/engine'

export function HelpPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="What the sizes mean">
        <p className="text-sm text-ink-300">
          A shoe size is a length of foot written in a scale, and the scales are not the same size.
          That is the whole difficulty. The European scale moves in halves, the American and
          British ones in thirds of an inch, and they do not line up.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          So the app does not convert a US size into a European one. It converts a size into the
          length of foot it fits, and then reads that length in every other scale. When one size
          covers more than one size in another scale, the app says so instead of picking one.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          Brazil uses the European scale less two. Japan uses the Mondopoint standard, which is
          the length of the foot in millimetres, written in centimetres.
        </p>
      </Card>

      <Card title="Where the numbers come from">
        <p className="text-sm text-ink-300">{STANDARD_SOURCE}.</p>
        <p className="mt-2 text-sm text-ink-300">
          The rules are in the code and the tables are worked out from them, so a table and the
          rule it came from cannot disagree. The known answers are in the tests: a foot of
          270.93 mm is UK 9, US 10 and EU 42.5, and a foot of 262.47 mm is UK 8 and US 9.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          The 38 brand-specific charts carry the brand's own address and the day they were read;
          the remaining brands use the published market table.
        </p>
      </Card>

      <Card title="How to measure a foot">
        <p className="text-sm text-ink-300">
          Stand on paper with the heel against the edge, mark the longest toe, and measure the gap.
          Wear the socks you would wear with the shoes, stand with your weight on the foot, and
          measure both feet and use the longer one.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          A foot is longer when you stand on it than when you sit down, which is why the number on
          a shoe is measured that way.
        </p>
      </Card>

      <Card title="What this app does not do">
        <p className="text-sm text-ink-300">
          It does not tell you whether a shoe fits. Width matters as much as length, and only the
          shoe itself can say. It does not read the size out of a shoe. And the charts are a guide:
          brands change their lasts, and a size in a chart is a range rather than a promise.
        </p>
        <p className="mt-2 text-sm text-ink-300">
          Nothing about a foot leaves the phone. There is no account needed, and the app works
          with no signal.
        </p>
      </Card>
    </div>
  )
}
