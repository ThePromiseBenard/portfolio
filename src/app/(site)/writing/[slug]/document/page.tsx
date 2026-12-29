import { Essay, essayPageMetadata } from "../essay";

// The proxy sends direct visits here. The server delivers the whole essay in the initial
// HTML, including to readers who cannot run the script that replaces a loading shell.
export const instant = false;

export const generateMetadata = essayPageMetadata;
export default Essay;
