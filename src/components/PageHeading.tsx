type PageHeadingProps = {
  title: string;
  description?: string;
};

export default function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <header className="page-heading">
      <h1 className="page-heading__title">{title}</h1>
      {description && <p className="page-heading__description">{description}</p>}
    </header>
  );
}
