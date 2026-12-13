export default function AcademicLayout({ title, description, children }) {
  return (
    <section className="academic-shell w-full min-w-0 flex flex-col gap-6 text-text-primary font-body [&_h1]:text-headline-lg [&_h2]:text-headline-md [&_h3]:text-body-strong [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_p]:leading-relaxed [&_small]:block [&_small]:text-text-secondary [&_small]:mt-1 [&_a]:text-primary-blue [&_a]:underline-offset-4 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-primary-blue">
      <div className="flex flex-col gap-2">
        <h1 className="text-headline-lg font-semibold">{title}</h1>
        <p className="text-text-secondary">{description}</p>
      </div>
      {children}
    </section>
  );
}
