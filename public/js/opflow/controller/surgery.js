/**
 * /surgery.html page.
 */ 
define([
    'jquery',
    'moment',
    'datepicker',
    'handlebars',
    'lodash',
    'select2',
    'text!opflow/view/surgery/app-content-header.html',
    'text!opflow/view/card-list/list.html',
    'text!opflow/view/room-setup-list/list.html',
    'text!opflow/view/flow-list/app-content-header.html',
    'text!opflow/view/flow-list/list.html',
    'opflow/controller/card-list',
    'opflow/controller/card-item-edit',
    'opflow/controller/debrief',
    'opflow/controller/surgery-procedure',
    'opflow/controller/surgery-surgeon',
    'opflow/controller/team-assignment-partial',
    'opflow/model/cards',
    'opflow/model/room',
    'opflow/model/flows',
    'opflow/model/surgery',
    'opflow/model/patient',
    'opflow/model/users',
    'opflow/controller/communicator-partial',
    'opflow/controller/flow-partial',
    'opflow/controller/room-setup-partial',
    'text!opflow/view/partials/surgery-surgeon-list.html',
    'text!opflow/view/partials/surgery-user-grid.html',
    'text!opflow/view/partials/flow-procedure-list.html',
    'opflow/model/bundles',
    'text!opflow/view/card/shared-card-template.html',
    'text!opflow/view/partials/edit-notification-modal.html',
    'text!opflow/view/partials/edit-surgery-modal.html'
], function(
    $,
    moment,
    datepicker,
    hbr,
    lodash,
    select2,
    headerTemplate,
    cardListTemplate,
    roomSetupsListTemplate,
    flowHeaderTemplate,
    flowListTemplate,
    cardListController,
    cardItemEditController,
    debriefController,
    surgeryProcedureController,
    surgerySurgeonController,
    teamAssignmentController,
    cards,
    room,
    flows,
    surgery,
    patient,
    users,
    communicatorPartial,
    flowPartial,
    roomSetupPartial,
    surgerySurgeonListTemplate,
    surgeryUserGridTemplate,
    flowProcedureListTemplate,
    bundles,
    cardTemplate,
    editNotificationModal,
    editSurgeryModal
    ) {

    var compiledCardTemplate = hbr.compile(cardTemplate);

    // Which card, flow, patient, and room are assigned to this surgery
    var surgeryId = window.currentSurgeryId();

    var roomTabLoaded = false;

    var cardId = null;
    var bundleCards = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#edit-notification-modal').html(editNotificationModal);
        $('#edit-surgery-modal').html(editSurgeryModal);

        $('.datepicker').datetimepicker({
            format: 'MM/DD/YYYY'
        });

        // Event handler for Select Card modal
        $('#surgery-tab-panels-container').on('click', '#select-card-modal-link', function(e) {
            showSelectCardModal();
        });

        // Event handler for Select Card modal
        $('#surgery-tab-panels-container').on('click', '#edit-card-item-modal-link', function (e) {
            showEditCardModal();
        });

        // Event handler for Select Card modal
        $('#surgery-tab-panels-container').on('click', '#add-card-item-modal-link', function (e) {
            showAddCardItemModal();
        });

        // Event handler for Select Room modal
        $('#select-room-setup-modal').on('click', '.select-room-setup-btn', function(e) {
            assignRoomSetupToSurgery($(this).data('id'));
        });

        // Event handler for Delete Room Setup button
        $('#select-room-setup-modal').on('click', '.delete-room-setup-btn', function (e) {
            e.preventDefault();
            deleteRoomSetup($(this).data('id'));
        });

        // Event handler for Select Room Setup button
        $('#surgery-tab-panels-container').on('click', '#select-room-setup-modal-link', function(e) {
            showSelectRoomSetupModal();
        });

        // Event handler for Select Flow modal
        $('#surgery-tab-panels-container').on('click', '#select-flow-modal-link', function(e) {
            showSelectFlowModal();
        });

        // Event handler for Select Card button
        $('#content-app-heading').on('click', '.modal-edit-surgery', function (e) {
            showEditSurgeryModal();
        });

        $('#edit-surgery-modal').on('click', '.update-surgery-properties-button', function (e) {
            updateSurgeryProperties();
        });

        // Event handler for Select Card button
        $('#select-card-modal').on('click', '.select-card-button', function(e) {
            assignCardToSurgery($(this).data('card-id'));
        });
        // Event handler for Confirm surgery review button
        $('#content-app-heading').on('click', '.switch-surgery-review', function (e) {
            setSurgeonReview($(this));
        });

        // Event handler for Select Flow button
        $('#select-flow-modal').on('click', '.select-flow-button', function(e) {
            assignFlowToSurgery($(this).data('flow-id'));
        });

        // Event handler for Delete Flow button
        $('#select-flow-modal').on('click', '.delete-flow-button', function (e) {
            e.preventDefault();
            deleteFlow($(this).data('flow-id'));
        });

        // Event handler for Select Room button
        $('#select-room-modal').on('click', '.select-room-button', function(e) {
            assignRoomToSurgery($(this).data('room-id'));
        });

        // Event handler for Room tab
        $('a[data-toggle="tab"]').on('shown.bs.tab', function(e) {
            if ($(e.target).attr('href') == '#room') {
                refreshRoomSetup();
            }
        });

        // Event handler for Next Step button
        $('.chat-panel').on('click', '.dashboard-chat-panel-send', function (e) {
            sendCommunication($(this).data('chat-section'));
        });

        // Populate the page with data
        refreshPage();

        debriefController.assignRefreshCommand(refreshPage);

        // Routing
        var hash = window.location.hash.substr(1);
        if (hash == 'card') {
            $('#card-tab-btn').click();
        }
        window.location.hash = '';
    };

    var showSelectCardModal = function() {
        $('#select-card-modal').modal('show');

        cardListController.showSurgerySelectCard(surgery.UserID, surgery.BundleID);
    };

    var showEditCardModal = function () {
        $('#edit-card-modal').modal('show');

        cardItemEditController.showSurgeryEditCard(surgery.SurgeryID, surgery.CardID);
    };

    var showAddCardItemModal = function () {
        $('#add-card-item-modal').modal('show');

        cardItemEditController.showSurgeryAddItem(surgery.SurgeryID, surgery.CardID);
    };

    var showSelectRoomSetupModal = function() {
        $('#select-room-setup-modal').modal('show');

        room.getSetups(function(data) {
            var context = { roomSetups: data };
            var compiledListTemplate = hbr.compile(roomSetupsListTemplate);
            $('#room-list-target').html(compiledListTemplate(context));
        });
    };

    /**
     * Displays the Select Flow modal
     */
    var showSelectFlowModal = function() {
        $('#select-flow-modal').modal('show');

        var compiledHeaderTemplate = hbr.compile(flowHeaderTemplate);
        $('#flow-list-app-header-target').html(compiledHeaderTemplate(surgery));
        flows.findBySurgery(surgery.SurgeryID, function (data) {
            var context = { flows: data, cardId: cardId };
            var compiledListTemplate = hbr.compile(flowListTemplate);
            $('#flow-list-target').html(compiledListTemplate(context));
        });
    };

   
    /**
     * Displays the Edit Surgery modal
     */
    var showEditSurgeryModal = function () {
        $('#edit-surgery-modal').modal('show');

        room.find(function (data) {
            $('select.select-room').empty();
            $.each(data, function (i, item) {
                $('select.select-room').append($('<option>', {
                    value: item.RoomID,
                    text: item.RoomDescription
                }));
            });

            $('select.select-room').val(surgery.RoomID);
        });

        surgery.getVendors(function (data) {
            if (data == null) {
                $('#surgery-edit-vendor').hide();
            } else {
                $('select.select-vendor').empty();
                $.each(data, function (i, vendor) {
                    $('select.select-vendor').append($('<option>', {
                        value: vendor.VendorID,
                        text: vendor.VendorDescription
                    }));
                });

                $('select.select-vendor').val(surgery.VendorID);
            }
        });

        var scheduleDate = moment(surgery.ScheduleDateTime).format('MM/DD/YYYY');
        $('input.surgery-schedule-date').val(scheduleDate);

        // load start time
        var $startTime = $('select.surgery-start-time');
        var startTimeIndex = moment('00:00', 'HH:mm');
        var endTime = moment('23:59', 'HH:mm');
        $startTime.empty();
        while (startTimeIndex < endTime) {
            $startTime.append($('<option>', {
                text: startTimeIndex.format('HH:mm')
            }));
            startTimeIndex = startTimeIndex.add(5, 'minutes');
        }

        var startTime = moment(surgery.ScheduleDateTime).format('HH:mm');
        $startTime.val(startTime);

        // Only send broadcast messages to "Role 100" users
        users.searchUsers(null, 100, function (data) {
            data.unshift({ UserID: '', FirstName:'', LastName: 'No Message' });

            $('select.surgery-edit-broadcast').empty();
            $.each(data, function (i, item) {
                $('select.surgery-edit-broadcast').append($('<option>', {
                    value: item.UserID,
                    text: item.FirstName + ' ' + item.LastName
                }));
            });
        });
    };

    /**
     * Update room / start time properties for a surgery
     */
    var updateSurgeryProperties = function () {
        var roomId = $('select.select-room').val();
        var startTime = $('select.surgery-start-time').val();
        var scheduleDate = $('input.surgery-schedule-date').val();
        var vendorId = $('select.select-vendor').val();
        var notificationUser = $('select.surgery-edit-broadcast').val();

        var surgeryDateTime = scheduleDate + ' ' + startTime;

        surgery.updateSurgeryProperties(surgery.SurgeryID, roomId, surgeryDateTime, vendorId, notificationUser, function(data) {
            window.location.reload();
        });
    };

    /**
     * Refresh all tabs on the page.
     */
    var refreshPage = function () {
        // Load surgery data on page load
        surgery.get(surgeryId, function(data) {

            if (data === null) {
                alert('No data available: No surgery selected.');
                return;
            }

            surgery.map(data);

            // Load surgery debrief tab
            debriefController.loadSurgeryDebriefData(surgery);
            surgeryProcedureController.loadProcedureEditSurgery(surgery);
            surgerySurgeonController.loadSurgeonEditSurgery(surgery);
            teamAssignmentController.loadSurgery(surgeryId);
            
            // Update the Edit Room Setup button link
            var $editRoomSetupBtn = $('#edit-room-setup-btn');
            if (surgery.RoomSetupID == null) {
                $editRoomSetupBtn.prop('href', '/room-setup.html');
            } else {
                $editRoomSetupBtn.prop('href', $editRoomSetupBtn.attr('href') + surgery.RoomSetupID);
            }

            // Compile handlebars templates while waiting for ajax response
            var patientTemplate = hbr.compile($('#patient-template').html());
            
            var patientData = surgery.Patient;

            if (patientData != null && patientData.BirthDate != null)
                patientData.Age = moment().diff(patientData.BirthDate, 'years');

            $('#patient').html(patientTemplate(patientData));

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeaderTemplate = hbr.compile(headerTemplate);
            var context = {
                surgery: surgery,
                patient: patientData
            };

            // Insert the compiled app-header-template into the DOM.
            $('#content-app-heading').html(compiledHeaderTemplate(context));

            // load surgeon list & colored user name grid
            loadSurgeryUsers();

            // Wire up send message buttons
            $('button.chat-panel-send').attr('data-surgery-id', surgeryId);

            // Populate the Flow Procedures List
            surgery.getProcedures(surgery.SurgeryID,
                function (data) {
                    if (data.length == 0) {
                        $('#flow-procedure-list').html('No bundle assigned to surgery');
                    } else {
                        var procedureTemplate = hbr.compile(flowProcedureListTemplate);
                        $('#flow-procedure-list').html(procedureTemplate(data));
                    }
                });

            if (surgery.CardID == null) {
                $('#card').html('No card assigned to surgery');
            } else {
                cardId = surgery.CardID;
                // Fetch card data
                cards.get(surgery.CardID, function(cards) {
                    $('#card-description').text(cards[0].CardDescription);
                });
                
                surgery.getCardItems(surgery.SurgeryID, function (items) {
                    var groups = _.groupBy(items, 'ItemType');
                    var groupData = new Array();
                    groupData.push({
                        GroupName: 'Equipment',
                        Items: groups.EQUIPMENT
                    });
                    groupData.push({
                        GroupName: 'Instrument',
                        Items: groups.INSTRUMENT
                    });
                    groupData.push({
                        GroupName: 'Medication',
                        Items: groups.MEDICATION
                    });
                    groupData.push({
                        GroupName: 'Supply',
                        Items: groups.SUPPLY
                    });
                        
                    $('.card-target').html(compiledCardTemplate(groupData));
                });
            }

            // Fetch flow data
            flowPartial.setFlowId(surgery.FlowID);
            flowPartial.setSurgeryId(surgery.SurgeryID);
            flowPartial.refreshPage();


            $('#room-setup-description').html(surgery.RoomSetupDescription);

            // Fetch Room Setup Data
            room.get(surgery.RoomID, function(data) {
                if (!(data instanceof Array)) {
                    return;
                }
                var room = data[0];
            });
        });
    };

    var loadSurgeryUsers = function () {
        surgery.getUsers(surgery.SurgeryID,
            function (data) {

                roomSetupPartial.injectSurgeryUsers(data);

                $.each(data, function (index, user) {
                    user.RoleColor = window.APP_ROLE_COLORS[user.RoleID];
                    user.Editable = user.UserID == OpFlow.AuthorizedUser.UserID;
                });

                var surgeons = _.filter(data, { RoleID: 1 });
                var currentSurgeon = _.find(surgeons, { UserID: OpFlow.AuthorizedUser.UserID });
                if (currentSurgeon != null) {
                    if (currentSurgeon.SurgeryReview == null) {
                        $('#surgeon-review-status').html('Surgeon Review Pending')
                            .addClass('btn-danger');

                    } else {
                        $('#surgeon-review-status').html('Surgeon Review Complete')
                        .addClass('btn-success');
                        
                    }
                } else {
                    $('#surgeon-review-status').hide();
                }

                var surgeonListTemplate = hbr.compile(surgerySurgeonListTemplate);
                var surgeonPanel = $('#flow-surgeon-list');
                surgeonPanel.html(surgeonListTemplate(surgeons));

                var nonSurgeons = _.filter(data,
                    function (user) {
                        return user.RoleID != 1;
                    });
                var userGridTemplate = hbr.compile(surgeryUserGridTemplate);
                var userGridPanel = $('#surgery-user-grid');
                userGridPanel.html(userGridTemplate(nonSurgeons));

                // return any other messages for the primary surgeon
                var primarySurgeon = _.first(surgeons, { RoleID: 1, OrderNbr: 1 });

                communicatorPartial.init(surgery.SurgeryID, primarySurgeon, null);
            }
        );
    }

    /**
     * Assigns a card to this surgery.
     * @param cardId
     */
    var assignCardToSurgery = function (cardId) {
        // Take no action if the same card was selected
        if (surgery.CardID === cardId) {
            alert('You are already using this card.');
            return;
        }

        surgery.assignCard(surgeryId, cardId, function(data) {

            var newUrl;
            if (window.location.href.indexOf('#') > -1) {
                newUrl = window.location.href + 'card';
            } else {
                newUrl = window.location.href + '#card';
            }
            window.location.href = newUrl;
            window.location.reload(true);
        });
    };

    var setSurgeonReview = function (target) {
        if (target.is('input')) {
            var checkUser = target.data('user-id');
            if (OpFlow.AuthorizedUser.UserID != checkUser)
                return;

            if (!target.is(':checked')) {
                $('.switch-surgery-review').prop('checked', true);
                return;
            }
        }
        else if (target.is('button')) {
            var surgeonChecked = $('.switch-surgery-review[data-user-id=' + OpFlow.AuthorizedUser.UserID + ']')
                .is(':checked');

            if (surgeonChecked)
                return;
        }

        var proceed = confirm('Surgeon review complete?');

        $('.switch-surgery-review').prop('checked', proceed);

        if (proceed) {
            $('#surgeon-review-status').html('Surgeon Review Complete')
                .removeClass('btn-danger')
                .addClass('btn-success');

            var timestamp = moment().format('YYYY-MM-DD HH:mm');
            surgery.surgeonReviewComplete(surgeryId, timestamp, function(data) {
                // no action needed...
            });
        }
    };

    var assignRoomSetupToSurgery = function(roomSetupId) {
        surgery.assignRoomSetup(surgeryId, roomSetupId, function(data) {
            window.location.reload();
        });
    };

    var deleteRoomSetup = function (roomSetupId) {
        var proceed = confirm('Delete this room setup?');

        if (!proceed)
            return;

        room.deleteSetup(roomSetupId, function (data) {
            $('#select-room-setup-modal').modal('hide');
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param flowId
     */
    var assignFlowToSurgery = function(flowId) {
        surgery.assignFlow(surgeryId, flowId, function(data) {
            window.location.reload();
        });
    };

    /**
     * Deletes a flow.
     * @param flowId
     */
    var deleteFlow = function (flowId) {
        var proceed = confirm('Delete this flow?');

        if (!proceed)
            return;

        flows.delete(flowId, function (data) {
            $('#select-flow-modal').modal('hide');
        });
    };

    /**
     * Assigns a flow to this surgery.
     * @param roomId
     */
    var assignRoomToSurgery = function(roomId) {
        surgery.assignRoom(surgeryId, roomId, function(data) {
            window.location.reload();
        });
    };
    

    /**
     * Insert the Room Setup view into the Room tab when it is clicked.
     * @param cardId
     * @return void
     */
    var refreshRoomSetup = function()
    {
        if (roomTabLoaded) {
            return;
        }

        // Fetch card data - Equipment on the card should be pre-populated on the Room Setup tab
        if (surgery.CardID != null) {
            cards.getCardItems(surgery.CardID, function(items) {
                var cardEquipmentItems = [];
                // Filter the list by EQUIPMENT items only.
                for (var i = 0; i < items.length; i++) {
                    if (items[i].ItemType == 'EQUIPMENT') {
                        // Map the Equipment Item listed on the card to an instance of a RoomSetup-specific Equipment Item.
                        // Null fields are those that are not defined for an Equipment Item outside of the context of a Room Setup.
                        cardEquipmentItems.push({
                            EquipmentPosition: '',
                            ItemDescription: items[i].ItemDescription,
                            ItemID: items[i].ItemID
                        });
                    }
                }

                roomSetupPartial.injectAdditionalEquipmentItems(cardEquipmentItems);
                roomSetupPartial.showRoomSetup(surgery.RoomSetupID, true, function() {});
            });
        } else {
            roomSetupPartial.showRoomSetup(surgery.RoomSetupID, true, function() {});
        }

        roomTabLoaded = true;
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});