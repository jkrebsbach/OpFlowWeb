/**
 * / Common logic for tray rationalization
 */
define([
        'jquery',
        'handlebars',
        'moment',
        'opflow/model/tray-rationalization',
        'opflow/model/item',
        'text!opflow/view/tray-rationalization/tray-custom-instrument.html', 
        'text!opflow/view/tray-rationalization/manage-proposal-template.html',
    'text!opflow/view/tray-rationalization/manage-proposal-items.html',
    'text!opflow/view/tray-rationalization/tray-audit-case-list.html'
    ],
    function ($, hbr, moment, trayRationalization, item, customInstrumentTemplate,
        manageProposalTemplate, manageProposalItems, auditCaseListTemplate) {
        
        var compiledCustomInstrumentTemplate = hbr.compile(customInstrumentTemplate);
        var compiledManageProposal = hbr.compile(manageProposalTemplate);
        var compiledManageProposalItems = hbr.compile(manageProposalItems);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);

        var _specialties = null;
        var _trays = null;
        var _surgeons = null;
        var _questions = null;
        
        var _proposedTrayId = null;
        var _refreshPage = null;

        var _initialized = false;

        var init = function (specialties, trays, surgeons, questions, refreshPage) {
            if (_initialized) // prevent firing twice
                return;

            _specialties = specialties;
            _trays = trays;
            _surgeons = surgeons;
            _questions = questions;
            
            _refreshPage = refreshPage;

            $('#configure-tray-modal').on('click', '.config-all-item-chk', toggleItemCheckAll);
            $('#configure-tray-modal').on('click', '.filter-instrument-btn', loadConfigurationItems);
            $('#configure-tray-modal').on('click', '.add-tray-btn', addProposedTrayInstruments);

            $('#tray-audit-modal').on('click', '.config-all-item-chk', toggleCaseCheckAll);
            $('#tray-audit-modal').on('click', '.audit-case-search-btn', searchAuditCase);
            $('#tray-audit-modal').on('click', '.add-selected-cases-btn', addAuditCases);
            $('#tray-audit-modal').on('change', '.audit-case-surgeon', auditSurgeonChanged);

            $('#custom-instrument-modal').on('click', '.custom-instrument-btn', addCustomInstrument);
            $('.content-wrapper').on('click', '.tray-audit-process-btn', showAuditProcess);

            _initialized = true;
        };

        var showConfigureModal = function(proposedTrayId, trayName) {
            _proposedTrayId = proposedTrayId;

            var $modal = $('#configure-tray-modal');
            $modal.modal('show');
            
            var context = {
                TrayProposalID: _proposedTrayId,
                TrayName: trayName,
                Specialties: _specialties,
                Trays: _trays,
                Surgeons: _surgeons,
                Questions: _questions,
                Vendor: OpFlow.AuthorizedUser.IsVendorRep
            };

            $('.proposal-detail').html('');

            var $proposalDetail = $('.proposal-header');
            $proposalDetail.html(compiledManageProposal(context));
            
            $proposalDetail.data('proposed-tray-id', _proposedTrayId);
            
            $proposalDetail.find('.config-specialty').select2({ width: '400px' })
                .on('change', specialtyChanged);
            $proposalDetail.find('.config-tray').select2({ width: '400px' })
                .on('change', loadConfigurationItems);
            $proposalDetail.find('.config-surgeon').select2({ width: '400px' })
                .on('change', surgeonChanged);
            $proposalDetail.find('.config-card').select2({ width: '400px' })
                .on('change', loadConfigurationItems);
        };

        var specialtyChanged = function(e) {
            var selectedSpecialties = $(e.target).val();

            var $surgeonSelect = $('#tray-configuration-header .config-surgeon');
            $surgeonSelect.empty();

            $.each(_surgeons, function() {
                var specialtyId = (this.SpecialtyID == null ? null : this.SpecialtyID.toString());

                if (selectedSpecialties == null ||
                    _.indexOf(selectedSpecialties, specialtyId) > -1) {

                    $surgeonSelect.append($('<option></option')
                        .attr('value', this.UserID)
                        .text(this.LastName + ', ' + this.FirstName));
                }
            });

            loadConfigurationItems();
        };

        var toggleCaseCheckAll = function () {
            var checkAll = $(this).is(':checked');
            $('#tray-audit-modal').find('.select-case-chk').prop("checked", checkAll);
        };

        var searchAuditCase = function () {
            var trayProposalId = $('.configure-tray-select').val();

            var surgeonUserId = $('.audit-case-surgeon').val();
            var specialtyId = $('.audit-case-specialty').val();
            var trayId = $('.audit-case-tray').val();
            var cardId = $('.audit-case-card').val();
            var beginDate = $('.audit-case-begin-date').val();
            var endDate = $('.audit-case-end-date').val();
            var target = $(this).data('target');

            $('#tray-audit-search-pnl').html('Searching...');

            trayRationalization.searchCases(trayProposalId,
                surgeonUserId,
                specialtyId,
                trayId,
                cardId,
                beginDate,
                endDate,
                target,
                function (data) {
                    $('#tray-audit-search-pnl').html(compiledAuditCaseList(data));
                });
        };

        var addAuditCases = function () {
            var surgeries = new Array();
            var target = $(this).data('target');
            var proposedTrayId = $(this).data('tray');

            $.each($('#tray-audit-search-pnl input.select-case-chk'), function (idx, row) {
                var checked = $(this).is(':checked');
                if (checked) {
                    surgeries.push($(this).data('surgery-id'));
                }
            });

            if (surgeries.length == 0) {
                alert('No cases selected');
                return;
            }

            $('#tray-audit-modal').modal('hide');
            $('#tray-audit-search-pnl').html('');


            trayRationalization.addCaseAudit(proposedTrayId, surgeries, target, function (data) {
                _refreshPage(proposedTrayId);
            });
        };

        var auditSurgeonChanged = function (e) {
            var surgeonId = $(e.target).val();

            var $cardSelect = $('#tray-audit-modal .audit-case-card');
            $cardSelect.empty();

            if (surgeonId == '') {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                $cardSelect.append('<option value=""></option>');
                trayRationalization.surgeonCards([surgeonId], function (cards) {
                    $.each(cards, function () {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    });
                });
            }
        };

        var toggleItemCheckAll = function () {
            var checkAll = $(this).is(':checked');
            $('#configure-tray-modal').find('.config-item-chk').prop("checked", checkAll);
        }

        var loadConfigurationItems = function() {
            var $header = $('#configure-tray-modal');

            var questions = new Array();
            var selectedSpecialties = $header.find('.config-specialty').val();
            var selectedTrays = $header.find('.config-tray').val();
            var surgeons = $header.find('.config-surgeon').val();
            var selectedCards = $header.find('.config-card').val();
            var cptCode = $header.find('.config-cpt').val();
            $.each($header.find('.config-question'), function(idx, question) {
                var $question = $(question);
                var answer = $question.val();
                if (answer != '') {
                    questions.push({
                        QuestionID: $question.data('question'),
                        Answer: $question.val()
                    });
                }
            });

            if (selectedSpecialties == null && selectedTrays == null && surgeons == null && selectedCards == null && cptCode == '' && questions.length == 0) {
                $('#configure-tray-modal .proposal-detail').html('No filter provided');
                return;
            }

            $('#configure-tray-modal .proposal-detail').html('Loading...');

            trayRationalization.trayRationalizationConfig(_proposedTrayId, selectedSpecialties, selectedTrays, surgeons, selectedCards, cptCode, questions, function(data) {
                $('#configure-tray-modal .proposal-detail').html(compiledManageProposalItems(data));
            });
        };
        var showAuditProcess = function (e) {
            $('#audit-protocol-modal').modal('show');
        };

        var surgeonChanged = function(e) {
            var surgeons = $(e.target).val();
            
            var $cardSelect = $('#configure-tray-modal .config-card');
            $cardSelect.empty();

            loadConfigurationItems();

            if (surgeons == null) {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                trayRationalization.surgeonCards(surgeons, function(cards) {
                    $.each(cards, function() {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    }); 
                });
            }
        };

        var addProposedTrayInstruments = function(e) {
            var instruments = getConfigInstruments();

            if (instruments.length == 0) {
                alert('No instruments selected for tray');
                return;
            }

            var trayName = $('.new-tray-name').val();
            var specialtyId = $('.new-tray-specialty').val();
            var proposedTrayId = $('.proposal-header').data('proposed-tray-id');
            var customized = $('#new-tray-customized').is(':checked');

            if (proposedTrayId == null) {
                if (trayName == '') {
                    alert('No name for new tray');
                    return;
                }
                if (specialtyId == '') {
                    alert('No specialty for new tray');
                    return;
                }
            }

            trayRationalization.addProposedTrayItems(proposedTrayId, trayName, specialtyId, customized, instruments, function(proposedTrayId) {
                $('#configure-tray-modal').modal('hide');
                _refreshPage(proposedTrayId);
            });
        };
        var addCustomInstrument = function () {
            var instrumentId = $('#custom-instrument-select').val();
            var quantity = $('#custom-instrument-quantity').val();

            if (quantity == 0) {
                alert('Provide quantity of instruments');
                return;
            }

            var instruments = [
                {
                    InstrumentID: instrumentId,
                    Quantity: quantity
                }
            ];

            trayRationalization.addProposedTrayItems(_proposedTrayId, null, instruments, function(proposedTrayId) {
                $('#custom-instrument-modal').modal('hide');
                _refreshPage(proposedTrayId);
            });
        };
        var getConfigInstruments = function() {
            var instruments = new Array();
            $.each($('#configure-tray-modal .config-row'),
                function() {
                    var $row = $(this);
                    var $checkbox = $row.find('.config-item-chk');
                    if ($checkbox.prop('checked')) {
                        instruments.push({
                            InstrumentID: $row.data('instrument-id'),
                            TrayItemID: $row.data('tray-item-id'),
                            Quantity: $row.data('quantity')
                        });
                    }
                });

            return instruments;
        };

        // Public API
        return {
            init: init,

            manageProposals: function () {
                var proposedTrayId = $(this).data('tray-id');
                var trayName = $(this).data('name');
                showConfigureModal(proposedTrayId, trayName);
            },

            customInstrument: function () {
                _proposedTrayId = $(this).data('tray-id');
                $('#custom-instrument-modal').modal('show');
                var body = $('#custom-instrument-modal .modal-body');
                body.html('Loading...');

                item.getInstruments(function(data) {
                    body.html(compiledCustomInstrumentTemplate(data));
                    body.find('.select2').select2({ width: '400px' });
                });
            },

            showSearchAuditCase: function () {
                $('#tray-audit-modal').find('.modal-title').text('Add Case for Audit');

                var proposedTrayId = $('.configure-tray-select').val();

                $('.audit-case-search-btn').data('target', 'A');
                $('.add-selected-cases-btn').data('target', 'A');
                $('.add-selected-cases-btn').data('tray', proposedTrayId);
                $('#tray-audit-modal').modal('show');
            },

            showSearchCountCase: function () {
                $('#tray-audit-modal').find('.modal-title').text('Add Case for Counting');

                var proposedTrayId = $('.configure-tray-select').val();

                $('.audit-case-search-btn').data('target', 'A');
                $('.add-selected-cases-btn').data('target', 'C');
                $('.add-selected-cases-btn').data('tray', proposedTrayId);
                $('#tray-audit-modal').modal('show');
            },
            
            createProposal: function() {
                showConfigureModal(null);
            },

            deleteProposedTrayInstrument: function(e) {
                e.preventDefault();

                var trayProposalId = $(this).data('tray-id');
                var instrumentId = $(this).data('instrument-id');
                var proceed = confirm('Delete this instrument from proposed tray?');

                if (!proceed) {
                    return;
                }

                trayRationalization.deleteProposedTrayItem(trayProposalId, instrumentId, function(data) {
                    _refreshPage(trayProposalId);
                });
            },

            addComparableInstrument: function (e) {
                e.preventDefault();

                var trayId = $(this).data('tray-id');
                var instrumentId = $(this).data('instrument-id');

                $('.comparable-instrument-btn').data('tray-id', trayId);
                $('.comparable-instrument-btn').data('instrument-id', instrumentId);

                $('#comparable-instrument-modal').modal('show');
            }
        };
    });