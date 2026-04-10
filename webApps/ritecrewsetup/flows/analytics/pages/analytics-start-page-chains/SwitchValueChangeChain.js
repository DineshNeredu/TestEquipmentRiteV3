define([
  'vb/action/actionChain',
  'vb/action/actions',
  'vb/action/actionUtils',
], (
  ActionChain,
  Actions,
  ActionUtils
) => {
  'use strict';

  class SwitchValueChangeChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {boolean} params.previousValue
     * @param {any} params.value
     * @param {string} params.updatedFrom
     */
    async run(context, { event, previousValue, value, updatedFrom }) {
      const { $page, $flow, $application, $constants, $variables } = context;

      if (value === true) {
        $variables.isHoursDays = "day";

        await Actions.callChain(context, {
          chain: 'SearchBtnAction',
        });
      }
      else{
      $variables.isHoursDays = "hour";

        await Actions.callChain(context, {
          chain: 'SearchBtnAction',
        });
      }
    }
  }

  return SwitchValueChangeChain;
});
