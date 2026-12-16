/**
 * @generated SignedSource<<df416f5d1f35efc684c61d554aa40908>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SportKey = "basketball" | "e_ice_hockey" | "ebasketball" | "esoccer" | "etennis" | "football" | "handball" | "ice_hockey" | "table_tennis" | "tennis" | "volleyball" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type LiveSportTabs$data = {
  readonly allLive: {
    readonly totalCount: number;
  };
  readonly sports: ReadonlyArray<{
    readonly key: SportKey;
    readonly liveEventCount: number;
    readonly name: string;
  }>;
  readonly " $fragmentType": "LiveSportTabs";
};
export type LiveSportTabs$key = {
  readonly " $data"?: LiveSportTabs$data;
  readonly " $fragmentSpreads": FragmentRefs<"LiveSportTabs">;
};

import LiveSportTabsRefetch_graphql from './LiveSportTabsRefetch.graphql';

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "refetch": {
      "connection": null,
      "fragmentPathInResult": [],
      "operation": LiveSportTabsRefetch_graphql
    }
  },
  "name": "LiveSportTabs",
  "selections": [
    {
      "alias": "allLive",
      "args": null,
      "concreteType": "EventConnection",
      "kind": "LinkedField",
      "name": "liveEvents",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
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
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "liveEventCount",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Query",
  "abstractKey": null
};

(node as any).hash = "12ca01feeeb6c10389af2d2a1aef8d3c";

export default node;
