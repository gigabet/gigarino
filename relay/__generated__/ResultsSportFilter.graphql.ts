/**
 * @generated SignedSource<<aca478b9785bab28ae0eb7b1252ea64b>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SportKey = "basketball" | "e_ice_hockey" | "ebasketball" | "esoccer" | "etennis" | "football" | "handball" | "ice_hockey" | "table_tennis" | "tennis" | "volleyball" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ResultsSportFilter$data = {
  readonly sports: ReadonlyArray<{
    readonly key: SportKey;
    readonly name: string;
  }>;
  readonly " $fragmentType": "ResultsSportFilter";
};
export type ResultsSportFilter$key = {
  readonly " $data"?: ResultsSportFilter$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResultsSportFilter">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResultsSportFilter",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Sport",
      "kind": "LinkedField",
      "name": "sports",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "key",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Query",
  "abstractKey": null
};

(node as any).hash = "8739ac3a0ebbfa9c20e8e6705ffbeaf1";

export default node;
