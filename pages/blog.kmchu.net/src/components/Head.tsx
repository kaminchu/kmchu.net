export const Head = (props: {
  title: string;
  keywords: string;
  description: string;
  stylesheets: string[];
  prerenders: string[];
}) => {
  return (
    <head>
      <meta httpEquiv="Content-Type" content="text/html; charset=UTF-8" />
      <meta httpEquiv="Content-Script-Type" content="text/javascript" />
      <meta httpEquiv="Content-Style-Type" content="text/css" />
      <title>{props.title}</title>
      <meta name="keywords" content={props.keywords} />
      <meta name="description" content={props.description} />
      {props.stylesheets.map((stylesheet) => (
        <link key={stylesheet} rel="stylesheet" href={stylesheet} />
      ))}
      {props.prerenders.map((prerender) => (
        <link key={prerender} rel="prerender" href={prerender} />
      ))}
    </head>
  );
};
