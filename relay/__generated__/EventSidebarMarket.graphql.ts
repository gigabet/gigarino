/**
 * @generated SignedSource<<daf97448e1b612d5428527861556b0d4>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type MarketKind = "anytime_goalscorer" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "handicap" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "set_correct_score" | "set_handicap" | "set_winner" | "teams_to_score" | "total_odd_even" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type EventSidebarMarket$data = {
  readonly id: string;
  readonly kind: MarketKind;
  readonly outcomes: ReadonlyArray<{
    readonly id: string;
    readonly index: number;
    readonly " $fragmentSpreads": FragmentRefs<"EventSidebarOdd">;
  }>;
  readonly " $fragmentType": "EventSidebarMarket";
};
export type EventSidebarMarket$key = {
  readonly " $data"?: EventSidebarMarket$data;
  readonly " $fragmentSpreads": FragmentRefs<"EventSidebarMarket">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "EventSidebarMarket",
  "selections": [
    (v0/*:: as any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "kind",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Outcome",
      "kind": "LinkedField",
      "name": "outcomes",
      "plural": true,
      "selections": [
        (v0/*:: as any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "index",
          "storageKey": null
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "EventSidebarOdd"
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Market",
  "abstractKey": null
};
})();

(node as any).hash = "630693c0d3f5e90ed9dcaf6648db9243";

export default node;
