/**
 * @generated SignedSource<<e9016701c19d2e3e28835876a1d486cb>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type MarketKind = "anytime_goalscorer" | "away_over_under" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "double_chance_goals_range" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "goals_range" | "handicap" | "highest_scoring_period" | "home_over_under" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "result_btts" | "result_goals_range" | "result_total_goals" | "set_correct_score" | "set_handicap" | "set_winner" | "team_goals_range" | "team_to_score" | "teams_to_score" | "three_way_handicap" | "tied_after_regulation" | "total_goals_btts" | "total_odd_even" | "winning_margin" | "%future added value";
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
