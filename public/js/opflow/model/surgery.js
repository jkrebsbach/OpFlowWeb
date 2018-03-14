define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function surgery() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Surgery object.
         * @return Card
         */
        new: function() {
            return surgery();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function(successCallback) {

        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {
            opflowXhr.get(
                '/api/Surgery',
                {
                    surgeryId: id
                },
                successCallback
            );
        },

        /**
         * Saves the provided surgery object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the surgery having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {

        },

        /**
         * Create new surgery.
         * @param surgeryId
         * @param cardId
         * @param successCallback
         */
        newSurgery: function (caseNbr, ptAcctNbr, ptDOB, ptInitials,
            ptGender, ptFirstName, ptLastName, ptBMI, specialtyID, surgeonUserID,
            roomID, bundleID, cptCode, scheduleDate, successCallback) {

            opflowXhr.post(
                '/api/surgery',
                {
                    CaseNbr: caseNbr,
                    PtAcctNbr: ptAcctNbr,
                    PtDOB: ptDOB,
                    PtInitials: ptInitials,
                    PtGender: ptGender,
                    PtFirstName: ptFirstName,
                    PtLastName: ptLastName,
                    PtBMI: ptBMI,
                    SpecialtyID: specialtyID,
                    SurgeonUserID: surgeonUserID,
                    RoomID: roomID,
                    BundleID: bundleID,
                    CptCode: cptCode,
                    ScheduleDate: scheduleDate
                },
                successCallback
            );
        },

        /**
         * Assign a card to this surgery.
         * @param surgeryId
         * @param cardId
         * @param successCallback
         */
        assignCard: function(surgeryId, cardId, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/assignCard?' + $.param(
                    {
                        surgeryId: surgeryId,
                        cardId: cardId
                    }
                ),
                {},
                successCallback
            );
        },

        /**
         * Assign a flow to this surgery.
         * @param surgeryId
         * @param flowId
         * @param successCallback
         */
        assignFlow: function(surgeryId, flowId, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/assignFlow?' + $.param(
                    {
                        surgeryId: surgeryId,
                        flowId: flowId
                    }),
                {},
                successCallback
            );
        },

        /**
         * Assign a room to this surgery.
         * @param surgeryId
         * @param roomId
         * @param successCallback
         */
        assignRoom: function(surgeryId, roomId, successCallback)
        {
            opflowXhr.post(
                '/api/surgery/assignRoom?' + $.param(
                    {
                        surgeryId: surgeryId,
                        roomId: roomId
                    }),
                {},
                successCallback
            );
        },

        /**
         * Assign a room to this surgery.
         * @param surgeryId
         * @param roomId
         * @param successCallback
         */
        updateItemUsedQuantity: function (surgeryId, itemId, quantity, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateCounts',
                {
                    SurgeryID: surgeryId,
                    ItemID: itemId,
                    Quantity: quantity
                },
                successCallback
            );
        }
    };
});