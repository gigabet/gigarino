/**
 * @generated SignedSource<<5f5ee41e2da0b345eb601bc83b831fdf>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type EventStatus = "ABANDONED" | "CANCELLED" | "ENDED" | "LIVE" | "POSTPONED" | "SCHEDULED" | "%future added value";
export type MatchOutcome = "D" | "L" | "W" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type StatisticsWidget$data = {
  readonly awayCompetitor: string;
  readonly awayTeamId: string | null | undefined;
  readonly homeCompetitor: string;
  readonly homeTeamId: string | null | undefined;
  readonly id: string;
  readonly insights: {
    readonly awayPosition: number | null | undefined;
    readonly awayRecent: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"StatisticsWidgetPastMatch">;
    }>;
    readonly headToHead: ReadonlyArray<{
      readonly outcome: MatchOutcome | null | undefined;
      readonly " $fragmentSpreads": FragmentRefs<"StatisticsWidgetPastMatch">;
    }>;
    readonly homePosition: number | null | undefined;
    readonly homeRecent: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"StatisticsWidgetPastMatch">;
    }>;
    readonly referee: string | null | undefined;
    readonly round: string | null | undefined;
    readonly stats: ReadonlyArray<{
      readonly away: string;
      readonly home: string;
      readonly key: string;
    }>;
    readonly venue: string | null | undefined;
  } | null | undefined;
  readonly status: EventStatus;
  readonly timeline: ReadonlyArray<{
    readonly id: string;
  }>;
  readonly tournament: {
    readonly standings: {
      readonly groups: ReadonlyArray<{
        readonly __typename: "StandingGroup";
      }>;
    } | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"StatisticsWidgetTable">;
  };
  readonly " $fragmentSpreads": FragmentRefs<"StatisticsWidgetTimeline">;
  readonly " $fragmentType": "StatisticsWidget";
};
export type StatisticsWidget$key = {
  readonly " $data"?: StatisticsWidget$data;
  readonly " $fragmentSpreads": FragmentRefs<"StatisticsWidget">;
};

import StatisticsWidgetRefetch_graphql from './StatisticsWidgetRefetch.graphql';

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "args": null,
  "kind": "FragmentSpread",
  "name": "StatisticsWidgetPastMatch"
},
v2 = [
  (v1/*:: as any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "refetch": {
      "connection": null,
      "fragmentPathInResult": [
        "node"
      ],
      "operation": StatisticsWidgetRefetch_graphql,
      "identifierInfo": {
        "identifierField": "id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "StatisticsWidget",
  "selections": [
    (v0/*:: as any*/),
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
      "name": "homeCompetitor",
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
      "name": "homeTeamId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "awayTeamId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "types",
          "value": [
            "GOAL",
            "RED_CARD",
            "PENALTY",
            "CORNER",
            "YELLOW_CARD"
          ]
        }
      ],
      "concreteType": "MatchIncident",
      "kind": "LinkedField",
      "name": "timeline",
      "plural": true,
      "selections": [
        (v0/*:: as any*/)
      ],
      "storageKey": "timeline(types:[\"GOAL\",\"RED_CARD\",\"PENALTY\",\"CORNER\",\"YELLOW_CARD\"])"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "StatisticsWidgetTimeline"
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Tournament",
      "kind": "LinkedField",
      "name": "tournament",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Standings",
          "kind": "LinkedField",
          "name": "standings",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "StandingGroup",
              "kind": "LinkedField",
              "name": "groups",
              "plural": true,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "__typename",
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "StatisticsWidgetTable"
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "MatchInsights",
      "kind": "LinkedField",
      "name": "insights",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "homePosition",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "awayPosition",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "venue",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "referee",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "round",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "MatchStat",
          "kind": "LinkedField",
          "name": "stats",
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
              "name": "home",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "away",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "PastMatch",
          "kind": "LinkedField",
          "name": "homeRecent",
          "plural": true,
          "selections": (v2/*:: as any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "PastMatch",
          "kind": "LinkedField",
          "name": "awayRecent",
          "plural": true,
          "selections": (v2/*:: as any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "PastMatch",
          "kind": "LinkedField",
          "name": "headToHead",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "outcome",
              "storageKey": null
            },
            (v1/*:: as any*/)
          ],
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

(node as any).hash = "e5460fe1a9e99e011148da814e6dd925";

export default node;
