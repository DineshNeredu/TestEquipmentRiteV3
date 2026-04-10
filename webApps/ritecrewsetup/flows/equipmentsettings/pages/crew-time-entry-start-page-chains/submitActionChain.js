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

  class submitActionChain extends ActionChain {

    /**
     * @param {Object} context
     * @param {Object} params
     * @param {object} params.event
     * @param {any} params.originalEvent
     */
    async run(context, { event, originalEvent }) {
      const { $page, $flow, $application, $constants, $variables, $functions } = context;

      const validateGroup = await $application.functions.validateGroup('misc');
      if (validateGroup === "valid") {
        const saveMiscData = await $functions.saveMiscData($variables.miscObj, $application.variables.user);

        const response = await Actions.callRest(context, {
          endpoint: 'TimeRite_Ords_Service/postEQPRite_MISCTransactions',
          body: saveMiscData,
        });

        if (response.ok) {
          await Actions.fireNotificationEvent(context, {
            summary: 'Your Miscellaneous transaction settings  have been saved successfully.',
            type: 'confirmation',
            displayMode: 'transient',
          });
        } else {
          await Actions.fireNotificationEvent(context, {
            summary: 'Failed To Save Miscellaneous transactions ',
            type: 'error',
            displayMode: 'transient',
          });

        }
      } else {
        await Actions.fireNotificationEvent(context, {
          summary: 'Please ensure that all required fields are selected before submitting.',
          type: 'error',
          displayMode: 'transient',
        });

      }


    }
  }

  return submitActionChain;
});
