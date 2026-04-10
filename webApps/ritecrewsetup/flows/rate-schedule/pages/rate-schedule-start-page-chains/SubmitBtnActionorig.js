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

  class SubmitBtnActionorig extends ActionChain {

    /**
     * @param {Object} context
     */
    async run(context) {
      const { $page, $flow, $application, $constants, $variables, $eq } = context;

      let eqp_rate_row_id = null;
      $variables.datavariables = false;

      const response = await Actions.callRest(context, {
        endpoint: 'TimeRite_Ords_Service/postInsertRateMaster',
        body: {
          rate_schedule: $variables.RateSchDetailName,
          rs_description: 'Rate Schedule',
          bill_rate_schedule_level: $application.variables.billRateScheduleLevel,
          multi_currency_enabled: $variables.multiCurrencyEnabled,
          allow_location_based_diff: $variables.location_based_differential,
          allow_hours_type_rate_diff: $variables.hoursTypeRateDiff,
          active_flag: $variables.activeFlag[0] === 'Yes' ? 'Yes' : 'No',
          default_flag: $variables.defautFlag,
          start_date: $variables.startDate
            ? $application.functions.formatDate($variables.startDate)
            : '',
          end_date: $variables.endDate
            ? $application.functions.formatDate($variables.endDate)
            : '',
          contract: $variables.contract,
          project_number: $variables.projectNumber,
          task_number: $variables.taskNumber
        }
      });

      if (!response.ok) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Failed To Create Rate Schedule Header',
          type: 'error',
          displayMode: 'transient',
        });
        return;
      }


      const response3 = await Actions.callRest(context, {
        endpoint: 'TimeRite_Ords_Service/getRateSchNames',
        requestTransformOptions: {
          filter: {
            op: '$eq',
            attribute: 'rate_schedule',
            value: $variables.RateSchDetailName,
          },
        },
      });

      if (
        !response3.ok ||
        !response3.body ||
        !response3.body.items ||
        response3.body.items.length === 0
      ) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Failed To Fetch Rate Schedule ID',
          type: 'error',
          displayMode: 'transient',
        });
        return;
      }

      eqp_rate_row_id = response3.body.items[0].eqp_rate_row_id;

      if (!eqp_rate_row_id) {
        await Actions.fireNotificationEvent(context, {
          summary: 'Invalid Rate Schedule ID',
          type: 'error',
          displayMode: 'transient',
        });
        return;
      }

     
      await ActionUtils.forEach(
        $variables.scheduleTblADP.data,
        async (item) => {

          const response2 = await Actions.callRest(context, {
            endpoint: 'TimeRite_Ords_Service/postInsertRateDetails',
            body: {
              rate_schedule_name: $variables.RateSchDetailName,
              non_labor_resource: $variables.NonLabourResource,
              location: $variables.selectedRow.location,
              addressline1: $variables.selectedRow.addressline1,
              addressline2: $variables.selectedRow.addressline2,
              city: $variables.selectedRow.city,
              country: $variables.selectedRow.country,
              zipcode: $variables.selectedRow.zipcode,
              longitude: $variables.selectedRow.longitude,
              latitude: $variables.selectedRow.latitude,
             // uom: $variables.uom,
              uom: item.rate_period || '',
             // rounding_threshold: $variables.roundingThreshold,
              rounding_threshold: item.threshold || '',

              rate_types: item.hour_type,
              cost_rate: item.cost_rate || '',
              bill_rate: item.bill_rate || '',
              currency: item.currency,

              rate_type_start_date: item.start_date
                ? $application.functions.formatDate(item.start_date)
                : '',

              rate_type_end_date: item.end_date
                ? $application.functions.formatDate(item.end_date)
                : '',

              equipment_resource_class: $variables.selectedEquipmentClass,
              eqp_rate_row_id: eqp_rate_row_id,
              
            }
          });

          if (!response2.ok) {
            $variables.datavariables = false;

            await Actions.fireNotificationEvent(context, {
              summary: 'Failed To Save Rate Schedule Details',
              type: 'error',
              displayMode: 'transient',
            });

            throw new Error('Rate detail insert failed');
          }

          $variables.datavariables = true;
        },
        { mode: 'serial' }
      );

   
      if ($variables.datavariables) {
        await Actions.navigateToPage(context, {
          page: 'rate-schedule-search',
          params: {
            rateSchName: $variables.RateSchDetailName,
          },
        });
      }

  
      await Actions.callComponentMethod(context, {
        selector: '#oj-dialog-1653737817-1',
        method: 'close',
      });
    }
  }

  return SubmitBtnActionorig;
});
