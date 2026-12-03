/**
 * @generated SignedSource<<ddc2eb899ccd979123a7191fa7ee2f6c>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type TicketReference$data = {
  readonly reference: string;
  readonly " $fragmentType": "TicketReference";
};
export type TicketReference$key = {
  readonly " $data"?: TicketReference$data;
  readonly " $fragmentSpreads": FragmentRefs<"TicketReference">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "TicketReference",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "reference",
      "storageKey": null
    }
  ],
  "type": "Ticket",
  "abstractKey": null
};

(node as any).hash = "5196d612bd8fb25013046c43c5b2edbd";

export default node;
