/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'select2',
    'lodash',
    'opflow/model/item',
    'opflow/model/procedure-profile',
    'text!opflow/view/tray-admin/modal-template.html',
    'text!opflow/view/tray-admin/app-content-header.html',
    'text!opflow/view/tray-admin/list.html'],
    function ($, hbr, moment, datepicker, select2, lodash, item, procedureProfile, modalTemplate, template, listTemplate) {
        /**
         * Initialize the page.
         * @return void
         */

        var compiledHeader = hbr.compile(template);
        var compiledList = hbr.compile(listTemplate);
        var compiledModal = hbr.compile(modalTemplate);

        var _trays = null;
        var _trayTypes = null;

        var init = function () {
            $('#content-app-heading').on('change', '#tray', loadTraySummary);
            $('#content-app-heading').on('change', '#tray-filter', refreshPage);
            $('#content-app-heading').on('click', '#tray-create-btn', showCreateTray);

            $('#tray-content-pnl').on('click', '#profile-add-btn', showAssociateOPP);
            $('#tray-content-pnl').on('click', '#instrument-add-btn', showAddInstrument);
            $('#tray-content-pnl').on('click', '.show-edit-profile-btn', showEditRow);
            $('#tray-content-pnl').on('click', '.show-edit-instrument-btn', showEditRow);
            $('#tray-content-pnl').on('click', '.item-save', saveEditProfile);
            $('#tray-content-pnl').on('click', '.item-save', saveEditInstrument);
            $('#tray-content-pnl').on('click', '.delete-instrument-btn', deleteInstrument);
            $('#tray-content-pnl').on('click', '.delete-profile-btn', deleteProfile);

            $('#tray-content-pnl').on('click', '#update-tray-btn', updateTray);

            $('#tray-modal-pnl').on('click', '#create-tray-btn', createTray);
            $('#tray-modal-pnl').on('click', '#add-instrument-btn', addInstrument);
            $('#tray-modal-pnl').on('click', '#add-profile-btn', associateOpp);
            $('#tray-modal-pnl').on('click', '#new-instrument-btn', showNewInstrument);
            $('#tray-modal-pnl').on('click', '#existing-instrument-btn', hideNewInstrument);

            refreshPage();
        };

        var refreshPage = function () {
            var trayId = $('#tray').val();
            var trayFilter = $('#tray-filter').val();

            item.getTrayAdmin(function (data) {
                $('#please-wait-modal').modal('hide');

                _trays = data.Trays;
                _trayTypes = data.TrayTypes;

                if (trayFilter == 'I') {
                    data.Trays = _.filter(data.Trays, { VendorID: null });
                } else if (trayFilter == 'V') {
                    data.Trays = _.filter(data.Trays, { VendorID: OpFlow.AuthorizedUser.ProviderID.toString() });
                }

                $('#tray-modal-pnl').html(compiledModal(data));
                $('#content-app-heading').html(compiledHeader(data));

                $('.select2').select2({ width: '400px' });

                if (trayId != null) {
                    $('#tray').val(trayId);
                    loadTraySummary();
                }

                $('#tray-filter').val(trayFilter);
            });            
        };

        var showNewInstrument = function (e) {
            e.preventDefault();

            $('#new-instrument-row').removeClass('hidden');
            $('#existing-instrument-row').addClass('hidden');
            $('#add-instrument-btn').data('mode', 'new');
        };

        var hideNewInstrument = function (e) {
            e.preventDefault();

            $('#new-instrument-row').addClass('hidden');
            $('#existing-instrument-row').removeClass('hidden');
            $('#add-instrument-btn').data('mode', 'existing');
        };

        var showEditRow = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.closest('tr');
            var $editRow = $readRow.next();
            
            $readRow.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var saveEditProfile = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $editRow = $this.closest('tr');

            var profileId = $editRow.data('id');
        };

        var saveEditInstrument = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $editRow = $this.closest('tr');

            var trayId = $('#tray').val();
            var instrumentId = $editRow.data('id');
            var quantity = $editRow.find('.item-edit-quantity').val();


            item.addTrayInstrument(trayId, instrumentId, quantity, function (data) {
                loadTraySummary();
            });
        };

        var loadTraySummary = function () {
            var trayId = $('#tray').val();

            if (trayId == null || trayId == '') {
                $('#tray-content-pnl').html('Select Tray');
                return;
            }

            item.getTrayAdminDetail(trayId, function (data) {
                data.Tray = _.find(_trays, { ItemID: parseInt(trayId) });
                data.TrayTypes = _trayTypes;

                $('#tray-content-pnl').html(compiledList(data));

                $.each($('select.initializable'),
                    function (index, select) {
                        var $select = $(select);
                        $select.val($select.data('original-value'));
                    });
            });
        };

        var showCreateTray = function () {
            $('#create-tray-modal').modal('show');
        };

        var createTray = function () {
            var trayName = $('#new-tray-name').val();
            var productNbr = $('#new-product-nbr').val();
            var trayTypeId = $('#new-tray-type').val();

            if (trayName == '') {
                alert('Please provide tray name');
                return;
            }

            item.createTray(trayName, productNbr, trayTypeId, function (data) {
                $('#create-tray-modal').modal('hide');

                refreshPage();
            });
        };

        var showAssociateOPP = function () {
            $('#associate-profile-modal').modal('show');
        };

        var associateOpp = function () {
            var trayId = $('#tray').val();
            var profileId = $('#profile-select').val();

            if (profileId == '') {
                alert('Please select profile to associate');
                return;
            }

            $('#associate-profile-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            procedureProfile.addProcedureProfileTray(profileId, trayId, function (data) {
                $('#please-wait-modal').modal('hide');

                loadTraySummary();
            });
        };

        var showAddInstrument = function () {
            $('#add-instrument-modal').modal('show');
        };

        var addInstrument = function () {
            var trayId = $('#tray').val();
            var quantity = $('#instrument-quantity').val();

            var mode = $(this).data('mode');

            if (quantity == '')
                quantity = 1;

            if (mode == 'new') {
                var newInstrument = $('#new-instrument-name').val();
                if (newInstrument == '') {
                    alert('Please provide new instrument name');
                    return;
                }

                var instrumentPost = [{
                    InstrumentName: newInstrument,
                    Quantity: quantity
                }];

                $('#add-instrument-modal').modal('hide');
                $('#please-wait-modal').modal('show');
                item.createTrayInstrument(trayId, instrumentPost, function (data) {
                    $('#please-wait-modal').modal('hide');

                    loadTraySummary();
                });
            } else {
                var instrumentId = $('#instrument-select').val();
                if (instrumentId == '') {
                    alert('Please provide instrument');
                    return;
                }

                $('#add-instrument-modal').modal('hide');
                $('#please-wait-modal').modal('show');
                item.addTrayInstrument(trayId, instrumentId, quantity, function (data) {
                    $('#please-wait-modal').modal('hide');

                    loadTraySummary();
                });
            }
        };

        var deleteProfile = function (e) {
            e.preventDefault();
            var proceed = confirm('Remove this profile from the tray?');

            if (!proceed)
                return;

            var trayId = $('#tray').val();
            var profileId = $(this).data('id');

            procedureProfile.deleteProcedureProfileTray(profileId, trayId, function (data) {
                loadTraySummary();
            });
        };

        var updateTray = function (e) {
            e.preventDefault();

            var trayId = $('#tray').val();
            var vendorTray = $('#vendor-tray').is(':checked');
            var productNbr = $('#product-nbr').val();
            var trayInstances = $('#tray-instances').val();
            var trayTypeId = $('#tray-type').val();

            var vendor = (vendorTray ? OpFlow.AuthorizedUser.ProviderID : null);

            $('#please-wait-modal').modal('show');
            item.updateTray(trayId, vendor, trayInstances, productNbr, trayTypeId, function (data) {
                refreshPage();
            });
        }

        var deleteInstrument = function (e) {
            e.preventDefault();
            var proceed = confirm('Remove this instrument from the tray?');

            if (!proceed)
                return;

            var trayId = $('#tray').val();
            var instrumentId = $(this).data('id');

            item.deleteTrayInstrument(trayId, instrumentId, function(data) {
                loadTraySummary();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });