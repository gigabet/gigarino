/**
 * @generated SignedSource<<63d5fb10eba3ebc6ce8a1e2976dac59f>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type HelpersServerTimeQuery$variables = Record<PropertyKey, never>;
export type HelpersServerTimeQuery$data = {
  readonly serverTime: string;
};
export type HelpersServerTimeQuery = {
  response: HelpersServerTimeQuery$data;
  variables: HelpersServerTimeQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "serverTime",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "HelpersServerTimeQuery",
    "selections": (v0/*:: as any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "HelpersServerTimeQuery",
    "selections": (v0/*:: as any*/)
  },
  "params": {
    "cacheID": "9fe5164e494f2923911ac392ec8009ee",
    "id": null,
    "metadata": {},
    "name": "HelpersServerTimeQuery",
    "operationKind": "query",
    "text": "query HelpersServerTimeQuery {\n  serverTime\n}\n"
  }
};
})();

(node as any).hash = "0bc08ec00e7951667b55da2386b380e3";

export default node;
