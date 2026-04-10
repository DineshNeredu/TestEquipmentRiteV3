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

  class AcceptBtnAction extends ActionChain {
    /**
     * @param {Object} context
     */
    async run(context) {
      const { $variables, $functions, $application } = context;


      // Show loader at start
      await Actions.callComponentMethod(context, {
        selector: '#loadingDialog',
        method: 'open',
      });

      const initialUpdatePayload = {
        "equipment_request_id": $variables.selectionrow.equipment_request_id,
        "inspection_stage": 'Project - Check In',
        "eqp_master_status": "EQP PROJECT INSPECTION"
      };



      const response = await Actions.callRest(context, {
        endpoint: 'TimeRite_Ords_Service/postEQPInspectionApproval',
        body: initialUpdatePayload,
      });

      const response4 = await Actions.callRest(context, {
        endpoint: 'TimeRite_Ords_Service/getTransferOrder2',
        uriParams: {
          'equipment_name': $variables.selectionrow.equipment_name,
          'request_id': $variables.selectionrow.eqp_request_number,
        },
      });

      const response6 = await Actions.callRest(context, {
        endpoint: 'getContractSummary/getEQUIPMENT_RITESHIPMENTS1_0GetExpOrgsLov2',
        uriParams: {
          orderNumber: response4.body.items[0].transfer_order_number,
        },
      });


      let payload = {
         "ReceiptSourceCode": "TRANSFER ORDER",
          "FromOrganizationCode": "OAK_PPM",
          "InsertAndProcessFlag":"true",
          "ShipmentNumber": response6.body.shipmentNumber,
          "lines": [
            {
          "ShipmentNumber": response6.body.shipmentNumber,
            "ItemNumber":response6.body.itemNumber,
           "Quantity": 1, 
           "DocumentLineNumber": 1,
           "UnitOfMeasure":response6.body.uom
    }
  ]
      }
      const response3 = await Actions.callRest(context, {
        endpoint: 'fusion_cloud/postFscmRestApiResources11_13_18_05ReceivingReceiptRequests2',
        body: payload,
      });


      await Actions.fireNotificationEvent(context, {
        summary: 'Items Received Successfully.',
        type: 'confirmation',
      });

      if (!response.ok) {
        await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'close',
        });



        await Actions.fireNotificationEvent(context, {
          summary: 'Initial status update failed',
          displayMode: 'transient',
          type: 'error',
        });

        return;
      } else {

        let obj =
        {
          "Message": "FYI- Request No."+ $variables.selectionrow.eqp_request_number+"  has been Accepted by. "  + $application.variables.user,
          "TaskCreator":$application.variables.user,
          "Role_Name": "OII Equipment Timekeeper"
        };

        const response2 = await Actions.callRest(context, {
          endpoint: 'EQUIPMENT_RITE_OIC/postEQP_ORACLE_WORKLI_POPUP_NOTIFI1_0Report',
          body: obj,
        });

        await Actions.callChain(context, {
          chain: 'SearchBtnAction',
        });

        await Actions.fireNotificationEvent(context, {
          summary: 'Accepted Successfully',
          displayMode: 'transient',
          type: 'confirmation',
        });
        await Actions.callComponentMethod(context, {
          selector: '#loadingDialog',
          method: 'close',
        });
      }


    }
  }

  return AcceptBtnAction;
});
