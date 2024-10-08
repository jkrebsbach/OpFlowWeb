define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function room() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Room object.
         * @return Card
         */
        new: function () {
            return room();
        },

        /**
         * Passes an array of Room objects to the success callback.
         * @param function successCallback
         */
        find: function (successCallback) {
            opflowXhr.get(
                '/api/Room',
                {
                },
                successCallback
            );
        },

        /**
         * Passes the Room object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function (roomGroupId, typeId, successCallback) {
            opflowXhr.get(
                '/api/room',
                {
                    roomGroupId: roomGroupId,
                    typeId: typeId
                },
                successCallback
            );
        },

        /**
         * Calls for a list of room types.
         * @param function successCallback
         */
        getTypes: function (successCallback) {
            opflowXhr.get(
                '/api/room/types',
                {
                },
                successCallback
            );
        },

        createRoomGroup: function (description, successCallback) {            
            opflowXhr.post(
                '/api/room/roomGroup?',
                {
                    RoomGroupDescription: description,
                },
                successCallback
            );
        },

        /**
         * Passes a list of room groups to the success callback.
         * @param successCallback
         */
        getGroups: function (successCallback) {
            opflowXhr.get(
                '/api/room/groups',
                {},
                successCallback
            );
        },

        createRoom: function (description, roomTypeID, roomGroupID, successCallback) {
            opflowXhr.post(
                '/api/room?',
                {
                    Description: description,
                    RoomTypeID: roomTypeID,
                    RoomGroupID: roomGroupID
                },
                successCallback
            );
        },

        editRoom: function (roomId, description, roomTypeID, roomGroupID, successCallback) {
            opflowXhr.put(
                '/api/room?' +
                $.param(
                    {
                        roomId: roomId
                    }
                ),
                {
                    Description: description,
                    RoomTypeID: roomTypeID,
                    RoomGroupID: roomGroupID
                },
                successCallback
            );
        },

        deleteRoom: function (roomId, successCallback) {
            opflowXhr.delete(
                '/api/room?' +
                $.param(
                    {
                        roomId: roomId
                    }
                ),
                {   
                },
                successCallback
            );
        },

        /**
         * Passes all room setups to the success callback.
         * @param locationId
         * @param successCallback
         */
        getSetups: function (successCallback) {
            opflowXhr.get(
                '/api/room/setups',
                {
                },
                successCallback
            );
        },

        /**
         * Creates a new room setup.
         * @param params
         * @param successCallback
         */
        createSetup: function (params, successCallback) {

        },

        /**
         * Updates an existing room setup.
         * @param roomSetupId       Int
         * @param params            Object
         * @param successCallback   Function
         */
        updateSetup: function (roomSetupId, params, successCallback) {
            if (roomSetupId == null) {
                opflowXhr.post(
                    '/api/room/roomSetup',
                    params,
                    successCallback
                );
            } else {
                opflowXhr.put(
                    '/api/room/roomSetup/' + roomSetupId,
                    params,
                    successCallback
                );
            }
        },

        /**
         * Deletes an existing room setup
         * @param {} roomSetupId 
         * @param {} successCallback 
         * @returns {} 
         */
        deleteSetup: function (roomSetupId, successCallback) {
            opflowXhr.delete(
                '/api/room/roomSetup/' + roomSetupId,
                {},
                successCallback
            );
        },

        /**
         * Passes an array containing a single room setup to the success callback.
         * @param roomSetupId
         * @param locationId
         * @param successCallback
         */
        getSetup: function (roomSetupId, successCallback) {
            opflowXhr.get(
                '/api/room/setups',
                {
                    roomSetupId: roomSetupId
                },
                successCallback
            );
        },

        /**
         * Passes an array containing a single room setup to the success callback.
         * @param roomSetupId
         * @param locationId
         * @param successCallback
         */
        getSetupDetail: function (roomSetupId, successCallback) {
            opflowXhr.get(
                '/api/room/setupDetail',
                {
                    roomSetupId: roomSetupId
                },
                successCallback
            );
        },

        /**
         * Upload new room setup image
         */
        getRoomSetupImage: function (roomSetupId, roomSetupImageId, successCallback) {
            opflowXhr.withErrorHandler(
                'get',
                '/api/image/roomSetup?' + $.param(
                    {
                        roomSetupId: roomSetupId,
                        roomSetupImageId: roomSetupImageId
                    }),
                {},
                successCallback,
                successCallback
            );
        },

        /**
         * Upload new room setup image
         */
        updateRoomSetupImage: function (roomSetupImageId, label, successCallback) {
            opflowXhr.post(
                '/api/room/roomSetupImage?' + $.param(
                    {
                        roomSetupImageId: roomSetupImageId
                    }),
                {
                    Comment: label
                },
                successCallback
            );
        },

        /**
         * Upload new room setup image
         */
        newRoomSetupImage: function (roomSetupId, label, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/room/roomSetupImage?' + $.param(
                    {
                        RoomSetupID: roomSetupId,
                        Label: label
                    }),
                filePayload,
                successCallback
            );
        },

        /**
         * Delete room setup image
         */
        deleteRoomSetupImage: function (roomSetupImageId, successCallback) {
            opflowXhr.delete(
                '/api/room/roomSetupImage/' + roomSetupImageId,
                {},
                successCallback
            );
        }

    };
});