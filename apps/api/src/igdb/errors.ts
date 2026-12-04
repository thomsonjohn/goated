export class IgdbError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "IgdbError";
    this.status = status;
  }
}
