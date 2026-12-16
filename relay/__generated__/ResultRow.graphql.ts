/**
 * @generated SignedSource<<256357b9d8ee39bdbf47cc67658c55b9>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type EventStatus = "ABANDONED" | "CANCELLED" | "ENDED" | "LIVE" | "POSTPONED" | "SCHEDULED" | "%future added value";
export type Side = "AWAY" | "HOME" | "%future added value";
export type SportKey = "basketball" | "e_ice_hockey" | "ebasketball" | "esoccer" | "etennis" | "football" | "handball" | "ice_hockey" | "table_tennis" | "tennis" | "volleyball" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ResultRow$data = {
  readonly awayCompetitor: string;
  readonly awayCountryCode: string | null | undefined;
  readonly awayImageUrl: string | null | undefined;
  readonly homeCompetitor: string;
  readonly homeCountryCode: string | null | undefined;
  readonly homeImageUrl: string | null | undefined;
  readonly result: {
    readonly awayScore: number | null | undefined;
    readonly confirmed: boolean;
    readonly corners: {
      readonly away: number;
      readonly home: number;
    } | null | undefined;
    readonly homeScore: number | null | undefined;
    readonly periodScores: ReadonlyArray<{
      readonly away: string;
      readonly home: string;
      readonly period: number;
    }>;
    readonly redCards: {
      readonly away: number;
      readonly home: number;
    } | null | undefined;
    readonly scoreText: string | null | undefined;
    readonly scorers: ReadonlyArray<{
      readonly name: string;
      readonly side: Side;
    }>;
    readonly status: EventStatus;
    readonly yellowCards: {
      readonly away: number;
      readonly home: number;
    } | null | undefined;
  } | null | undefined;
  readonly sport: {
    readonly key: SportKey;
  };
  readonly startTime: string;
  readonly " $fragmentType": "ResultRow";
};
export type ResultRow$key = {
  readonly " $data"?: ResultRow$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResultRow">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "home",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "away",
  "storageKey": null
},
v2 = [
  (v0/*:: as any*/),
  (v1/*:: as any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResultRow",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Sport",
      "kind": "LinkedField",
      "name": "sport",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "key",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "startTime",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "homeCompetitor",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "homeImageUrl",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "homeCountryCode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "awayCompetitor",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "awayImageUrl",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "awayCountryCode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "EventResult",
      "kind": "LinkedField",
      "name": "result",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "status",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "confirmed",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "homeScore",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "awayScore",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "scoreText",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "PeriodScore",
          "kind": "LinkedField",
          "name": "periodScores",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "period",
              "storageKey": null
            },
            (v0/*:: as any*/),
            (v1/*:: as any*/)
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResultScorer",
          "kind": "LinkedField",
          "name": "scorers",
          "plural": true,
          "selections": [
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
              "name": "side",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "TeamCount",
          "kind": "LinkedField",
          "name": "corners",
          "plural": false,
          "selections": (v2/*:: as any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "TeamCount",
          "kind": "LinkedField",
          "name": "yellowCards",
          "plural": false,
          "selections": (v2/*:: as any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "TeamCount",
          "kind": "LinkedField",
          "name": "redCards",
          "plural": false,
          "selections": (v2/*:: as any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Event",
  "abstractKey": null
};
})();

(node as any).hash = "a7f68b0ce10fdcb9a92a0330977c1e9f";

export default node;
