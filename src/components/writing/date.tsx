const formatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "Africa/Lagos",
});

export function PublicationDate({ value }: { value: string }) {
  return <time dateTime={value}>{formatter.format(new Date(value))}</time>;
}
