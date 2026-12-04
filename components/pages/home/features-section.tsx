import { HOME_FEATURES } from "@/utils"

export function FeaturesSection() {
  return (
    <section id="features" className="border-border scroll-mt-14 border-t">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 md:py-24">
        <h2 className="max-w-xl text-3xl leading-tight font-medium tracking-[-0.01em] text-balance md:text-4xl">
          What the editor does
        </h2>
        <p className="text-subtle mt-4 max-w-lg leading-relaxed">
          Everything runs in your browser. Your last graph is saved locally and
          reopens where you left it.
        </p>
        <div className="mt-10 grid gap-x-12 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">
          {HOME_FEATURES.map((feature) => (
            <div key={feature.title} className="border-border border-t py-6">
              <div className="flex items-center gap-2.5">
                <feature.icon
                  className="text-muted-foreground size-4"
                  strokeWidth={1.5}
                />
                <h3 className="font-medium">{feature.title}</h3>
              </div>
              <p className="text-subtle mt-2 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
